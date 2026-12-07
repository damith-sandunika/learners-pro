<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <title>Payment Receipt – {{ \App\Support\BrandHelper::name() }}</title>
</head>
<body style="margin:0;padding:0;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;background-color:#f1f5f9;line-height:1.6;-webkit-font-smoothing:antialiased;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#f1f5f9;">
        <tr>
            <td align="center" style="padding:32px 16px;">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 10px 40px rgba(15,23,42,0.08);">
                    <tr>
                        <td style="background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%);padding:36px 40px;text-align:center;">
                            <span style="display:inline-block;font-size:26px;font-weight:800;color:#ffffff;letter-spacing:-0.5px;">{{ strtoupper(\App\Support\BrandHelper::name()) }}</span><br>
                            <span style="display:inline-block;font-size:11px;font-weight:700;color:#f97316;letter-spacing:0.2em;margin-top:4px;">ACADEMY</span>
                        </td>
                    </tr>
                    <tr>
                        <td style="background:linear-gradient(135deg,#059669 0%,#047857 100%);padding:28px 40px;text-align:center;">
                            <h1 style="margin:0;font-size:24px;font-weight:700;color:#ffffff;">Payment Received</h1>
                            <p style="margin:8px 0 0;font-size:15px;color:rgba(255,255,255,0.9);">Thank you for your payment</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:40px;">
                            <p style="margin:0 0 16px;font-size:16px;color:#334155;">Dear <strong style="color:#0f172a;">{{ $student->full_name }}</strong>,</p>
                            <p style="margin:0 0 28px;font-size:16px;color:#475569;">This email confirms that we have received your payment. Details are below.</p>

                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#ecfdf5;border-radius:12px;border:1px solid #a7f3d0;margin-bottom:24px;">
                                <tr>
                                    <td style="padding:24px;border-left:4px solid #059669;">
                                        <p style="margin:0 0 12px;font-size:13px;font-weight:700;color:#065f46;text-transform:uppercase;letter-spacing:0.05em;">Payment Information</p>
                                        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                                            <tr><td style="padding:8px 0;font-size:14px;color:#64748b;">Amount</td><td style="padding:8px 0;font-size:20px;font-weight:700;color:#059669;text-align:right;">LKR {{ number_format($payment->amount, 2) }}</td></tr>
                                            <tr><td style="padding:8px 0;font-size:14px;color:#64748b;">Date</td><td style="padding:8px 0;font-size:14px;color:#0f172a;text-align:right;">{{ \Carbon\Carbon::parse($payment->payment_date)->format('F d, Y') }}</td></tr>
                                            @if($payment->remarks)
                                            <tr><td style="padding:8px 0;font-size:14px;color:#64748b;">Remarks</td><td style="padding:8px 0;font-size:14px;color:#0f172a;text-align:right;">{{ $payment->remarks }}</td></tr>
                                            @endif
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#f8fafc;border-radius:12px;border:1px solid #e2e8f0;margin-bottom:24px;">
                                <tr>
                                    <td style="padding:24px;border-left:4px solid #0f172a;">
                                        <p style="margin:0 0 12px;font-size:13px;font-weight:700;color:#0f172a;text-transform:uppercase;letter-spacing:0.05em;">Account Summary</p>
                                        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                                            <tr><td style="padding:8px 0;font-size:14px;color:#64748b;">Package Price</td><td style="padding:8px 0;font-size:14px;color:#0f172a;text-align:right;">LKR {{ number_format($student->package_price, 2) }}</td></tr>
                                            <tr><td style="padding:8px 0;font-size:14px;color:#64748b;">Total Paid</td><td style="padding:8px 0;font-size:14px;color:#059669;font-weight:600;text-align:right;">LKR {{ number_format($student->paid_amount, 2) }}</td></tr>
                                            <tr><td style="padding:12px 0 0;font-size:14px;color:#64748b;">Remaining Balance</td><td style="padding:12px 0 0;font-size:18px;font-weight:700;text-align:right;color:{{ $student->balance > 0 ? '#dc2626' : '#059669' }};">LKR {{ number_format($student->balance, 2) }}</td></tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>

                            @if($student->balance > 0)
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#fef3c7;border-radius:12px;border:1px solid #fcd34d;margin-bottom:24px;">
                                <tr><td style="padding:16px 20px;font-size:14px;color:#92400e;">You have an outstanding balance of <strong>LKR {{ number_format($student->balance, 2) }}</strong>. Please clear it to continue your lessons.</td></tr>
                            </table>
                            @else
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#ecfdf5;border-radius:12px;border:1px solid #a7f3d0;margin-bottom:24px;">
                                <tr><td style="padding:16px 20px;font-size:14px;color:#065f46;font-weight:600;">Your account is fully paid. Thank you!</td></tr>
                            </table>
                            @endif

                            <p style="margin:0;font-size:15px;color:#475569;">If you have any questions about this payment, please contact us.</p>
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
