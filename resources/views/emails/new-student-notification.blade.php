<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New Student – {{ \App\Support\BrandHelper::name() }}</title>
</head>
<body style="margin:0;padding:0;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;background-color:#f1f5f9;line-height:1.6;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#f1f5f9;">
        <tr>
            <td align="center" style="padding:32px 16px;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 10px 40px rgba(15,23,42,0.08);">
                    <tr>
                        <td style="background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%);padding:36px 40px;text-align:center;">
                            <span style="font-size:26px;font-weight:800;color:#fff;letter-spacing:-0.5px;">{{ strtoupper(\App\Support\BrandHelper::name()) }}</span><br>
                            <span style="font-size:11px;font-weight:700;color:#f97316;letter-spacing:0.2em;">ACADEMY</span>
                        </td>
                    </tr>
                    <tr>
                        <td style="background:linear-gradient(135deg,#059669 0%,#047857 100%);padding:28px 40px;text-align:center;">
                            <h1 style="margin:0;font-size:24px;font-weight:700;color:#fff;">New Student Registered</h1>
                            <p style="margin:8px 0 0;font-size:15px;color:rgba(255,255,255,0.9);">Super Admin notification</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:40px;">
                            <p style="margin:0 0 24px;font-size:16px;color:#475569;">A new student has been registered and may require your attention.</p>
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#f0fdf4;border-radius:12px;border:1px solid #bbf7d0;">
                                <tr>
                                    <td style="padding:24px;border-left:4px solid #059669;">
                                        <p style="margin:0 0 16px;font-size:13px;font-weight:700;color:#065f46;text-transform:uppercase;letter-spacing:0.05em;">Student Details</p>
                                        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                                            <tr><td style="padding:8px 0;font-size:14px;color:#64748b;">Name</td><td style="padding:8px 0;font-size:14px;color:#0f172a;font-weight:600;text-align:right;">{{ $student->full_name }}</td></tr>
                                            @if($student->nic)
                                            <tr><td style="padding:8px 0;font-size:14px;color:#64748b;">NIC</td><td style="padding:8px 0;font-size:14px;color:#0f172a;text-align:right;">{{ $student->nic }}</td></tr>
                                            @endif
                                            @if($student->email)
                                            <tr><td style="padding:8px 0;font-size:14px;color:#64748b;">Email</td><td style="padding:8px 0;font-size:14px;color:#0f172a;text-align:right;">{{ $student->email }}</td></tr>
                                            @endif
                                            @if($student->phone)
                                            <tr><td style="padding:8px 0;font-size:14px;color:#64748b;">Phone</td><td style="padding:8px 0;font-size:14px;color:#0f172a;text-align:right;">{{ $student->phone }}</td></tr>
                                            @endif
                                            <tr><td style="padding:8px 0;font-size:14px;color:#64748b;">Branch</td><td style="padding:8px 0;font-size:14px;color:#0f172a;font-weight:600;text-align:right;">{{ $branchName }}</td></tr>
                                            @if($student->admission_date)
                                            <tr><td style="padding:8px 0;font-size:14px;color:#64748b;">Admission Date</td><td style="padding:8px 0;font-size:14px;color:#0f172a;text-align:right;">{{ \Carbon\Carbon::parse($student->admission_date)->format('F d, Y') }}</td></tr>
                                            @endif
                                        </table>
                                    </td>
                                </tr>
                            </table>
                            <p style="margin:24px 0 0;font-size:14px;color:#64748b;">This is an automated notification. No action is required unless you wish to review the registration.</p>
                            <p style="margin:28px 0 0;font-size:15px;color:#475569;">Best regards,<br><strong style="color:#0f172a;">The {{ \App\Support\BrandHelper::name() }} Team</strong></p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:24px 40px;text-align:center;background:#f8fafc;border-top:1px solid #e2e8f0;">
                            <p style="margin:0;font-size:12px;color:#94a3b8;">Automated message from {{ \App\Support\BrandHelper::name() }}.</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
