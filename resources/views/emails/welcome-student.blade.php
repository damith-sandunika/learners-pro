<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to {{ $appName }}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
    <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f3f4f6;">
        <tr>
            <td align="center" style="padding: 40px 20px;">
                <table role="presentation" style="max-width: 600px; width: 100%; border-collapse: collapse; background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                    <!-- Header -->
                    <tr>
                        <td style="padding: 40px 40px 30px; text-align: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px 8px 0 0;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">Welcome to {{ $appName }}!</h1>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style="padding: 40px;">
                            <p style="margin: 0 0 20px; color: #374151; font-size: 16px; line-height: 1.6;">
                                Dear <strong style="color: #1f2937;">{{ $student->full_name }}</strong>,
                            </p>
                            
                            <p style="margin: 0 0 20px; color: #374151; font-size: 16px; line-height: 1.6;">
                                We are thrilled to welcome you to {{ $appName }}! Your registration has been successfully completed.
                            </p>
                            
                            <!-- Registration Details Card -->
                            <div style="background-color: #f9fafb; border-left: 4px solid #3b82f6; padding: 20px; margin: 30px 0; border-radius: 4px;">
                                <h2 style="margin: 0 0 15px; color: #1f2937; font-size: 20px; font-weight: 600;">Registration Details</h2>
                                <table role="presentation" style="width: 100%; border-collapse: collapse;">
                                    <tr>
                                        <td style="padding: 8px 0; color: #6b7280; font-size: 14px; width: 40%;">Full Name:</td>
                                        <td style="padding: 8px 0; color: #1f2937; font-size: 14px; font-weight: 600;">{{ $student->full_name }}</td>
                                    </tr>
                                    @if($student->nic)
                                    <tr>
                                        <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">NIC Number:</td>
                                        <td style="padding: 8px 0; color: #1f2937; font-size: 14px; font-weight: 600;">{{ $student->nic }}</td>
                                    </tr>
                                    @endif
                                    @if($student->license_category)
                                    <tr>
                                        <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">License Category:</td>
                                        <td style="padding: 8px 0; color: #1f2937; font-size: 14px; font-weight: 600;">{{ $student->license_category }}</td>
                                    </tr>
                                    @endif
                                    @if($student->admission_date)
                                    <tr>
                                        <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Admission Date:</td>
                                        <td style="padding: 8px 0; color: #1f2937; font-size: 14px; font-weight: 600;">{{ \Carbon\Carbon::parse($student->admission_date)->format('F d, Y') }}</td>
                                    </tr>
                                    @endif
                                </table>
                            </div>
                            
                            <p style="margin: 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                                We are committed to providing you with the best driving education experience. Our team of experienced instructors is ready to guide you through your journey to becoming a confident and safe driver.
                            </p>
                            
                            <p style="margin: 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                                If you have any questions or need assistance, please don't hesitate to contact us. We're here to help!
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

