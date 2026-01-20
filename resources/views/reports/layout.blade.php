<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'Report')</title>
    <style>
        @page {
            margin: 20mm 15mm 25mm 15mm;
        }
        
        /* Landscape orientation support */
        @page landscape {
            size: A4 landscape;
            margin: 20mm 15mm 25mm 15mm;
        }
        
        /* First page only - larger top margin for header */
        @page :first {
            margin-top: 75mm;
        }
        
        body {
            font-family: 'DejaVu Sans', Arial, sans-serif;
            font-size: 9pt;
            color: #000000;
            margin: 0;
            padding: 0;
            line-height: 1.4;
        }
        
        /* Header with Logo and School Name - First Page Only */
        .header-container {
            position: absolute;
            top: -65mm;
            left: 0;
            right: 0;
            width: 100%;
            padding: 3mm 0;
            border-bottom: 2px solid #000000;
        }
        
        .header-top {
            display: table;
            width: 100%;
            margin-bottom: 2mm;
        }
        
        .header-left {
            display: table-cell;
            vertical-align: top;
            width: 30%;
        }
        
        .header-right {
            display: table-cell;
            vertical-align: top;
            text-align: right;
            width: 70%;
        }
        
        .logo-container {
            max-width: 60mm;
            max-height: 70px;
        }
        
        .logo-container img {
            max-width: 100%;
            max-height: 70px;
            object-fit: contain;
        }
        
        .school-name {
            font-size: 16pt;
            font-weight: bold;
            color: #000000;
            font-family: 'DejaVu Sans', Arial, sans-serif;
            text-transform: uppercase;
            letter-spacing: 0.5pt;
            margin: 0;
            padding: 0;
            text-align: right;
        }
        
        /* Red and Blue Separator Line */
        .separator-line {
            height: 3mm;
            margin: 0;
            background: linear-gradient(to right, #DC143C 0%, #DC143C 50%, #0000CD 50%, #0000CD 100%);
            border: none;
        }
        
        /* Main Content Area - Start immediately after separator (max 5px gap) */
        .content {
            margin-top: 0;
            padding-top: 1.5pt;
            min-height: calc(100vh - 50mm);
        }
        
        /* Report Title */
        .report-title {
            text-align: center;
            font-size: 12pt;
            font-weight: bold;
            color: #000000;
            margin: 0 0 2mm 0;
            text-decoration: underline;
        }
        
        .report-title u {
            text-decoration: underline;
        }
        
        /* Tables */
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 5mm 0;
            font-size: 9pt;
        }
        
        thead {
            display: table-header-group;
        }
        
        tbody {
            display: table-row-group;
        }
        
        th {
            padding: 5pt 3pt;
            text-align: left;
            font-weight: bold;
            border: 1px solid #000000;
            background-color: #FFFFFF;
            color: #000000;
            font-size: 9pt;
        }
        
        td {
            padding: 4pt 3pt;
            border: 1px solid #000000;
            color: #000000;
            font-size: 9pt;
        }
        
        tr {
            page-break-inside: avoid;
        }
        
        /* Summary Section - Force to last page */
        .summary-section {
            margin-top: 10mm;
            page-break-before: always;
            page-break-inside: avoid;
        }
        
        .summary-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 3mm;
            page-break-inside: avoid;
        }
        
        .summary-table th,
        .summary-table td {
            padding: 3pt 4pt;
            border: 1px solid #000000;
            text-align: left;
            font-size: 7pt;
            color: #000000;
        }
        
        .summary-table th {
            font-weight: bold;
            background-color: #FFFFFF;
        }
        
        /* Footer with Page Numbers - Repeats on Every Page */
        .footer-container {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            height: 20mm;
            margin: 0 -15mm -20mm;
            padding: 3mm 15mm;
            border-top: 1px solid #000000;
        }
        
        .footer-content {
            position: relative;
            width: 100%;
            height: 100%;
        }
        
        .footer-text {
            position: absolute;
            bottom: 2mm;
            left: 0;
            font-size: 7pt;
            color: #000000;
        }
        
        .page-number {
            position: absolute;
            bottom: 2mm;
            right: 0;
            font-size: 7pt;
            color: #000000;
            font-weight: bold;
            text-align: right;
        }
        
        .page-number:before {
            content: "Page " counter(page) " of " counter(pages);
        }
        
        /* Diagonal Accent (Blue and Red) in Bottom-Right */
        .footer-accent {
            position: absolute;
            bottom: 0;
            right: 0;
            width: 40mm;
            height: 15mm;
            overflow: hidden;
        }
        
        .footer-accent-red {
            position: absolute;
            bottom: 0;
            right: 0;
            width: 0;
            height: 0;
            border-left: 40mm solid transparent;
            border-bottom: 15mm solid #DC143C;
        }
        
        .footer-accent-blue {
            position: absolute;
            bottom: 0;
            right: 0;
            width: 40mm;
            height: 3mm;
            background-color: #0000CD;
        }
        
        /* Utility Classes */
        .text-center {
            text-align: center;
        }
        
        .text-right {
            text-align: right;
        }
        
        .font-bold {
            font-weight: bold;
        }
        
        .mb-2 {
            margin-bottom: 2mm;
        }
        
        .mt-2 {
            margin-top: 2mm;
        }
        
        /* Report Info Section */
        .report-info {
            margin: 1mm 0;
            font-size: 7pt;
            color: #000000;
            text-align: center;
        }
    </style>
    @yield('styles')
</head>
<body>
    <!-- Header - First Page Only -->
    <div class="header-container">
        <div class="header-top">
            <div class="header-left">
                @if(file_exists(public_path('images/logo.png')))
                    <div class="logo-container">
                        <img src="{{ public_path('images/logo.png') }}" alt="Logo">
                    </div>
                @endif
            </div>
            <div class="header-right">
                <h1 class="school-name">SISIRA DRIVING TRAINING SCHOOL MONARAGALA</h1>
            </div>
        </div>
        <div class="separator-line"></div>
        @php
            // Support multiple branch variable patterns
            $branchInfo = null;
            if (isset($branch)) {
                // DSR-01, DSR-03, DSR-04, DSR-05 pass branch directly
                $branchInfo = is_object($branch) ? $branch : (is_array($branch) ? (object)$branch : null);
            } elseif (isset($student)) {
                // DSR-02 and Student Profile have student with branch relationship
                if (is_object($student) && isset($student->branch)) {
                    $branchInfo = $student->branch;
                } elseif (is_array($student) && isset($student['branch'])) {
                    $branchInfo = is_object($student['branch']) ? $student['branch'] : (object)$student['branch'];
                }
            }
        @endphp
        @if($branchInfo)
            <div class="report-info">
                Address: {{ is_object($branchInfo) ? ($branchInfo->address ?? 'N/A') : ($branchInfo['address'] ?? 'N/A') }} | Phone: {{ is_object($branchInfo) ? ($branchInfo->phone ?? 'N/A') : ($branchInfo['phone'] ?? 'N/A') }}
            </div>
        @endif
    </div>
    
    <!-- Main Content -->
    <div class="content">
        <h2 class="report-title">@yield('report_title')</h2>
        
        @yield('content')
        
        @yield('summary')
    </div>
    
    <!-- Footer - Repeats on Every Page -->
    <div class="footer-container">
        <div class="footer-content">
            <div class="footer-text">
                Printed on {{ \Carbon\Carbon::now()->format('F d, Y h:i A') }}
            </div>
            <div class="page-number"></div>
            <div class="footer-accent">
                <div class="footer-accent-red"></div>
                <div class="footer-accent-blue"></div>
            </div>
        </div>
    </div>
</body>
</html>
