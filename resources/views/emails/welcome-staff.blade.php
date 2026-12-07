<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome - {{ \App\Support\BrandHelper::name() }}</title>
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
                        <td style="background:linear-gradient(135deg,#4f46e5 0%,#6366f1 100%);padding:28px 40px;text-align:center;">
                            <h1 style="margin:0;font-size:24px;font-weight:700;color:#fff;">Your Account is Ready</h1>
                            <p style="margin:8px 0 0;font-size:15px;color:rgba(255,255,255,0.9);">Staff login details</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:40px;">
                            <p style="margin:0 0 16px;font-size:16px;color:#334155;">Hello <strong style="color:#0f172a;">{{ $user->name }}</strong>,</p>
                            <p style="margin:0 0 24px;font-size:16px;color:#475569;">Your staff account for {{ \App\Support\BrandHelper::name() }} has been created. Log in using the email this was sent to.</p>
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#eef2ff;border-radius:12px;border:1px solid #c7d2fe;">
                                <tr>
                                    <td style="padding:24px;border-left:4px solid #4f46e5;">
                                        <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#3730a3;text-transform:uppercase;letter-spacing:0.05em;">Login URL</p>
                                        <p style="margin:0 0 16px;font-size:15px;"><a href="{{ $loginUrl }}" style="color:#4f46e5;font-weight:600;text-decoration:none;">{{ $loginUrl }}</a></p>
                                        <p style="margin:0;font-size:14px;color:#64748b;">Use Forgot password on the login page to set or reset your password.</p>
                                    </td>
                                </tr>
                            </table>
                            <p style="margin:24px 0 0;font-size:15px;color:#475569;">Contact your administrator or Super Admin if you have questions.</p>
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
