class Profile {
  final String id;
  final String fullName;
  final String email;
  final String? phone;
  final String? flatNumber;
  final String? role;

  Profile({
    required this.id,
    required this.fullName,
    required this.email,
    this.phone,
    this.flatNumber,
    this.role,
  });

  factory Profile.fromJson(Map<String, dynamic> json) {
    return Profile(
      id: json['id'] as String,
      fullName: json['full_name'] as String,
      email: json['email'] as String,
      phone: json['phone'] as String?,
      flatNumber: json['flat_number'] as String?,
      role: json['role'] as String?,
    );
  }
}

class Bill {
  final String id;
  final num amount;
  final String dueDate;
  final String billingMonth;
  final String? description;
  final String status;
  final String? paidAt;
  final String? paymentReference;

  Bill({
    required this.id,
    required this.amount,
    required this.dueDate,
    required this.billingMonth,
    this.description,
    required this.status,
    this.paidAt,
    this.paymentReference,
  });

  factory Bill.fromJson(Map<String, dynamic> json) {
    return Bill(
      id: json['id'] as String,
      amount: json['amount'] as num,
      dueDate: json['due_date'] as String,
      billingMonth: json['billing_month'] as String,
      description: json['description'] as String?,
      status: json['status'] as String,
      paidAt: json['paid_at'] as String?,
      paymentReference: json['payment_reference'] as String?,
    );
  }
}

class Complaint {
  final String id;
  final String subject;
  final String description;
  final String category;
  final String status;
  final String? adminResponse;
  final String createdAt;

  Complaint({
    required this.id,
    required this.subject,
    required this.description,
    required this.category,
    required this.status,
    this.adminResponse,
    required this.createdAt,
  });

  factory Complaint.fromJson(Map<String, dynamic> json) {
    return Complaint(
      id: json['id'] as String,
      subject: json['subject'] as String,
      description: json['description'] as String,
      category: json['category'] as String,
      status: json['status'] as String,
      adminResponse: json['admin_response'] as String?,
      createdAt: json['created_at'] as String,
    );
  }
}

class Notice {
  final String id;
  final String title;
  final String content;
  final String priority;
  final String createdAt;

  Notice({
    required this.id,
    required this.title,
    required this.content,
    required this.priority,
    required this.createdAt,
  });

  factory Notice.fromJson(Map<String, dynamic> json) {
    return Notice(
      id: json['id'] as String,
      title: json['title'] as String,
      content: json['content'] as String,
      priority: json['priority'] as String,
      createdAt: json['created_at'] as String,
    );
  }
}
