<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Daily Summary – {{ $data['branch_name'] }}</title>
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
                        <td style="background:linear-gradient(135deg,#0f172a 0%,#334155 100%);padding:24px 40px;">
                            <p style="margin:0;font-size:12px;font-weight:700;color:#f97316;text-transform:uppercase;letter-spacing:0.1em;">Daily Report</p>
                            <h1 style="margin:8px 0 0;font-size:22px;font-weight:700;color:#fff;">{{ $data['branch_name'] }}</h1>
                            <p style="margin:4px 0 0;font-size:14px;color:#94a3b8;">{{ $data['date'] }} · Closed by {{ $data['closed_by'] }}</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:32px 40px;">
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#f8fafc;border-radius:12px;border:1px solid #e2e8f0;margin-bottom:20px;">
                                <tr>
                                    <td style="padding:20px 24px;border-left:4px solid #f97316;">
                                        <p style="margin:0 0 16px;font-size:13px;font-weight:700;color:#0f172a;text-transform:uppercase;letter-spacing:0.05em;">Overview</p>
                                        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                                            <tr><td style="padding:6px 0;font-size:14px;color:#64748b;">New Registrations</td><td style="padding:6px 0;font-size:14px;color:#0f172a;font-weight:600;text-align:right;">{{ $data['registrations_count'] }} Students</td></tr>
                                            <tr><td style="padding:6px 0;font-size:14px;color:#64748b;">Total Income</td><td style="padding:6px 0;font-size:14px;color:#059669;font-weight:600;text-align:right;">LKR {{ number_format($data['total_income'], 2) }}</td></tr>
                                            <tr><td style="padding:6px 0;font-size:14px;color:#64748b;">Total Expenses</td><td style="padding:6px 0;font-size:14px;color:#dc2626;text-align:right;">LKR {{ number_format($data['total_expenses'], 2) }}</td></tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#eff6ff;border-radius:12px;border:1px solid #bfdbfe;margin-bottom:20px;">
                                <tr>
                                    <td style="padding:20px 24px;border-left:4px solid #3b82f6;">
                                        <p style="margin:0 0 8px;font-size:13px;font-weight:700;color:#1e40af;text-transform:uppercase;letter-spacing:0.05em;">Net Balance</p>
                                        <p style="margin:0;font-size:24px;font-weight:700;color:#1e40af;">LKR {{ number_format($data['net_balance'], 2) }}</p>
                                        <p style="margin:4px 0 0;font-size:12px;color:#64748b;">Income minus Expenses</p>
                                    </td>
                                </tr>
                            </table>
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#f8fafc;border-radius:12px;border:1px solid #e2e8f0;margin-bottom:20px;">
                                <tr>
                                    <td style="padding:20px 24px;border-left:4px solid #0f172a;">
                                        <p style="margin:0 0 12px;font-size:13px;font-weight:700;color:#0f172a;text-transform:uppercase;letter-spacing:0.05em;">Training &amp; Examinations</p>
                                        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                                            <tr><td style="padding:6px 0;font-size:14px;color:#64748b;">Trials Today</td><td style="padding:6px 0;font-size:14px;color:#0f172a;text-align:right;">{{ $data['trials_count'] }}</td></tr>
                                            <tr><td style="padding:6px 0;font-size:14px;color:#64748b;">Exams Today</td><td style="padding:6px 0;font-size:14px;color:#0f172a;text-align:right;">{{ $data['exams_count'] }}</td></tr>
                                            <tr><td style="padding:6px 0;font-size:14px;color:#64748b;">Practical Sessions</td><td style="padding:6px 0;font-size:14px;color:#0f172a;text-align:right;">{{ $data['practices_count'] }}</td></tr>
                                            <tr><td style="padding:6px 0;font-size:14px;color:#64748b;">Instructors Involved</td><td style="padding:6px 0;font-size:14px;color:#0f172a;text-align:right;">{{ $data['instructors_involved'] }}</td></tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                            @if(count($data['expenses_list']) > 0)
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#fefce8;border-radius:12px;border:1px solid #fde047;margin-bottom:20px;">
                                <tr>
                                    <td style="padding:20px 24px;border-left:4px solid #eab308;">
                                        <p style="margin:0 0 12px;font-size:13px;font-weight:700;color:#713f12;text-transform:uppercase;letter-spacing:0.05em;">Expenses Breakdown</p>
                                        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="font-size:13px;">
                                            <tr style="border-bottom:1px solid #e2e8f0;">
                                                <td style="padding:8px 0;color:#64748b;font-weight:600;">Category</td>
                                                <td style="padding:8px 0;color:#64748b;font-weight:600;">Description</td>
                                                <td style="padding:8px 0;color:#64748b;font-weight:600;text-align:right;">LKR</td>
                                            </tr>
                                            @foreach($data['expenses_list'] as $exp)
                                            <tr style="border-bottom:1px solid #f1f5f9;">
                                                <td style="padding:8px 0;color:#0f172a;">{{ $exp['category'] }}</td>
                                                <td style="padding:8px 0;color:#475569;">{{ $exp['description'] ?? '-' }}</td>
                                                <td style="padding:8px 0;color:#0f172a;text-align:right;">{{ number_format($exp['amount'], 2) }}</td>
                                            </tr>
                                            @endforeach
                                        </table>
                                    </td>
                                </tr>
                            </table>
                            @else
                            <p style="margin:0 0 20px;font-size:14px;color:#64748b;">No expenses recorded for today.</p>
                            @endif
                            <p style="margin:24px 0 0;font-size:14px;color:#64748b;">Report generated by {{ \App\Support\BrandHelper::name() }}.</p>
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
