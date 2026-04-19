import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'package:file_picker/file_picker.dart';
import '../../providers/auth_provider.dart';
import '../../core/supabase/supabase_client.dart';
import '../../core/theme/app_theme.dart';
import '../../widgets/empty_state.dart';
import '../../widgets/status_badge.dart';

class DocumentsScreen extends ConsumerStatefulWidget {
  const DocumentsScreen({super.key});

  @override
  ConsumerState<DocumentsScreen> createState() => _DocumentsScreenState();
}

class _DocumentsScreenState extends ConsumerState<DocumentsScreen> {
  List<dynamic> _documents = [];
  bool _loading = true;
  bool _uploading = false;

  @override
  void initState() {
    super.initState();
    Future.microtask(() => _fetchDocuments());
  }

  Future<void> _fetchDocuments() async {
    final user = ref.read(authProvider).user;
    if (user == null) {
      if (mounted) setState(() => _loading = false);
      return;
    }
    try {
      final data = await SupabaseService.client
          .from('documents')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', ascending: false);
      if (mounted) {
        setState(() {
          _documents = data;
          _loading = false;
        });
      }
    } catch (e) {
      print('Error fetching documents: $e');
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _uploadDocument() async {
    final user = ref.read(authProvider).user;
    final flatId = ref.read(authProvider).flatId;
    if (user == null) return;

    try {
      FilePickerResult? result = await FilePicker.pickFiles(
        type: FileType.custom,
        allowedExtensions: ['pdf', 'png', 'jpg', 'jpeg'],
      );

      if (result != null && result.files.single.path != null) {
        setState(() => _uploading = true);

        File file = File(result.files.single.path!);
        final fileName = '${DateTime.now().millisecondsSinceEpoch}_${result.files.single.name}';
        final filePath = '${user.id}/$fileName';

        // Upload to Supabase Storage
        await SupabaseService.client.storage.from('documents').upload(filePath, file);

        final String fileUrl = SupabaseService.client.storage.from('documents').getPublicUrl(filePath);

        // Insert into table
        await SupabaseService.client.from('documents').insert({
          'user_id': user.id,
          'flat_id': flatId,
          'title': result.files.single.name,
          'document_type': 'identity',
          'file_url': fileUrl,
          'status': 'verified', // Just marking it verified for mock purposes
        });

        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Document uploaded successfully')));
          _fetchDocuments();
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Error uploading document: $e')));
      }
    } finally {
      if (mounted) setState(() => _uploading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Documents Vault'),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 16.0),
            child: ElevatedButton.icon(
              onPressed: _uploading ? null : _uploadDocument,
              icon: _uploading ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white)) : const Icon(Icons.upload, size: 16),
              label: Text(_uploading ? 'Uploading...' : 'Upload'),
            ),
          )
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Securely store your identity and property documents', style: AppStyles.bodyMedium.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.6))),
                  const SizedBox(height: 24),

                  if (_documents.isEmpty)
                    const EmptyState(
                      icon: Icons.folder_open,
                      message: 'No documents yet',
                    )
                  else
                    LayoutBuilder(
                      builder: (context, constraints) {
                        return GridView.builder(
                          shrinkWrap: true,
                          physics: const NeverScrollableScrollPhysics(),
                          gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                            crossAxisCount: constraints.maxWidth >= 768 ? 3 : 1,
                            mainAxisSpacing: 16,
                            crossAxisSpacing: 16,
                            mainAxisExtent: 160,
                          ),
                          itemCount: _documents.length,
                          itemBuilder: (context, index) {
                            final doc = _documents[index];
                            final date = DateTime.tryParse(doc['created_at']);

                            return Card(
                              child: InkWell(
                                onTap: () {},
                                borderRadius: BorderRadius.circular(10),
                                child: Padding(
                                  padding: const EdgeInsets.all(20.0),
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      Row(
                                        children: [
                                          Icon(
                                            doc['title'].toString().toLowerCase().endsWith('pdf') ? Icons.picture_as_pdf : Icons.image,
                                            color: Theme.of(context).primaryColor,
                                            size: 32,
                                          ),
                                          const SizedBox(width: 16),
                                          Expanded(
                                            child: Column(
                                              crossAxisAlignment: CrossAxisAlignment.start,
                                              children: [
                                                Text(doc['title'], style: AppStyles.h4, maxLines: 1, overflow: TextOverflow.ellipsis),
                                                Text(
                                                  doc['document_type'].toString().toUpperCase(),
                                                  style: AppStyles.labelSmall.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.5)),
                                                ),
                                              ],
                                            ),
                                          ),
                                        ],
                                      ),
                                      const Spacer(),
                                      Row(
                                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                        children: [
                                          Text(
                                            date != null ? DateFormat('MMM d, yyyy').format(date) : '',
                                            style: AppStyles.bodySmall.copyWith(color: Theme.of(context).colorScheme.onSurface.withOpacity(0.5)),
                                          ),
                                          StatusBadge.fromString(doc['status']),
                                        ],
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            );
                          },
                        );
                      }
                    ),
                ],
              ),
            ),
    );
  }
}
