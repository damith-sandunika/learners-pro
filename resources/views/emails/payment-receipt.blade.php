<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Payment Receipt - {{ $appName }}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
    <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f3f4f6;">
        <tr>
            <td align="center" style="padding: 40px 20px;">
                <table role="presentation" style="max-width: 600px; width: 100%; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                    <!-- Header -->
                    <tr>
                        <td style="padding: 40px 40px 30px; text-align: center; background: linear-gradient(135deg, #10b981 0%, #059669 100%); border-radius: 8px 8px 0 0;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">Payment Receipt</h1>
                            <p style="margin: 10px 0 0; color: #d1fae5; font-size: 16px;">Thank you for your payment!</p>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 40px;">
                            <p style="margin: 0 0 20px; color: #374151; font-size: 16px; line-height: 1.6;">
                                Dear <strong style="color: #1f2937;">{{ $student->full_name }}</strong>,
                            </p>
                            
                            <p style="margin: 0 0 30px; color: #374151; font-size: 16px; line-height: 1.6;">
                                This email confirms that we have received your payment. Please find the payment details below:
                            </p>
                            
                            <!-- Payment Details Card -->
                            <div style="background-color: #f9fafb; border-left: 4px solid #10b981; padding: 20px; margin: 30px 0; border-radius: 4px;">
                                <h2 style="margin: 0 0 15px; color: #1f2937; font-size: 20px; font-weight: 600;">Payment Information</h2>
                                <table role="presentation" style="width: 100%; border-collapse: collapse;">
                                    <tr>
                                        <td style="padding: 8px 0; color: #6b7280; font-size: 14px; width: 40%;">Amount Paid:</td>
                                        <td style="padding: 8px 0; color: #059669; font-size: 18px; font-weight: 700;">${{ number_format($payment->amount, 2) }}</td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Payment Date:</td>
                                        <td style="padding: 8px 0; color: #1f2937; font-size: 14px; font-weight: 600;">{{ \Carbon\Carbon::parse($payment->payment_date)->format('F d, Y') }}</td>
                                    </tr>
                                    @if($payment->remarks)
                                    <tr>
                                        <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Remarks:</td>
                                        <td style="padding: 8px 0; color: #1f2937; font-size: 14px;">{{ $payment->remarks }}</td>
                                    </tr>
                                    @endif
                                </table>
                            </div>
                            
                            <!-- Balance Information Card -->
                            <div style="background-color: #eff6ff; border-left: 4px solid #3b82f6; padding: 20px; margin: 30px 0; border-radius: 4px;">
                                <h2 style="margin: 0 0 15px; color: #1f2937; font-size: 20px; font-weight: 600;">Account Summary</h2>
                                <table role="presentation" style="width: 100%; border-collapse: collapse;">
                                    <tr>
                                        <td style="padding: 8px 0; color: #6b7280; font-size: 14px; width: 40%;">Package Price:</td>
                                        <td style="padding: 8px 0; color: #1f2937; font-size: 14px; font-weight: 600;">${{ number_format($student->package_price, 2) }}</td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Total Paid:</td>
                                        <td style="padding: 8px 0; color: #059669; font-size: 14px; font-weight: 600;">${{ number_format($student->paid_amount, 2) }}</td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Remaining Balance:</td>
                                        <td style="padding: 8px 0; color: {{ $student->balance > 0 ? '#dc2626' : '#059669' }}; font-size: 16px; font-weight: 700;">
                                            ${{ number_format($student->balance, 2) }}
                                        </td>
                                    </tr>
                                </table>
                            </div>
                            
                            @if($student->balance > 0)
                            <div style="background-color: #fef3c7; border: 1px solid #fbbf24; padding: 15px; margin: 30px 0; border-radius: 4px;">
                                <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.6;">
                                    <strong>Note:</strong> You have an outstanding balance of <strong>${{ number_format($student->balance, 2) }}</strong>. Please make arrangements to clear this balance to continue your lessons.
                                </p>
                            </div>
                            @else
                            <div style="background-color: #d1fae5; border: 1px solid #10b981; padding: 15px; margin: 30px 0; border-radius: 4px;">
                                <p style="margin: 0; color: #065f46; font-size: 14px; line-height: 1.6;">
                                    <strong>Great news!</strong> Your account is fully paid. Thank you for your prompt payment!
                                </p>
                            </div>
                            @endif
                            
                            <p style="margin: 30px 0 20px; color: #374151; font-size: 16px; line-height: 1.6;">
                                If you have any questions about this payment or your account, please don't hesitate to contact us.
                            </p>
                            
                            <p style="margin: 30px 0 20px; color: #374151; font-size: 16px; line-height: 1.6;">
                                Best regards,<br>
                                <strong style="color: #1f2937;">The {{ $appName }} Team</strong>
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="padding: 30px 40px; text-align: center; background-color: #f9fafb; border-top: 1px solid #e5e7eb; border-radius: 0 0 8px 8px;">
                            <p style="margin: 0; color: #6b7280; font-size: 14px;">
                                This is an automated email from {{ $appName }}. Please do not reply to this email.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>

