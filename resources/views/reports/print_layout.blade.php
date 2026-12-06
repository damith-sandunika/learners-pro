<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'Report')</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        'school-red': '#8B0000',
                    }
                }
            }
        }
    </script>
    <style>
        @page {
            margin: 1cm;
        }
        
        @media print {
            header, footer, .no-print {
                display: none !important;
            }
            
            body {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
                font-size: 9pt !important;
                color: #000000 !important;
                margin-top: 0 !important;
            }
            
            @page {
                size: A4;
                margin: 1cm;
                /* Suppress browser default headers/footers (URL, Date) */
                marks: none;
                @top-center { content: ""; }
                @bottom-center { content: ""; }
                @top-left { content: ""; }
                @top-right { content: ""; }
                @bottom-left { content: ""; }
                @bottom-right { content: ""; }
            }
            
            @page :first {
                margin-top: 1cm;
            }
            
            @page landscape {
                size: A4 landscape;
                margin: 1cm;
            }
            
            @page landscape:first {
                margin-top: 1cm;
            }
            
            table {
                font-size: 9pt !important;
                color: #000000 !important;
            }
            
            th, td {
                color: #000000 !important;
                border-color: #000000 !important;
            }
            
            .print-container {
                padding: 0 !important;
                box-shadow: none !important;
                background: white !important;
                max-width: none !important;
                width: 100% !important;
            }
            
            .school-header {
                color: #8B0000 !important;
            }
            
            .content {
                margin-top: 0 !important;
                padding-top: 0 !important;
            }
            /* No page numbers, URL, or date in print output */
            .page-number, [class*="page-number"], [data-page] { display: none !important; }
            /* Never hide data tables – ensure they always render in print */
            .print-container .content table { display: table !important; }
            .print-container .content thead { display: table-header-group !important; }
            .print-container .content tbody { display: table-row-group !important; }
            .print-container .content tr { display: table-row !important; }
            .print-container .content th,
            .print-container .content td { display: table-cell !important; }
            
            table {
                page-break-inside: auto;
            }
            
            thead {
                display: table-header-group;
            }
            
            tfoot {
                display: table-footer-group;
            }
            
            tr {
                page-break-inside: avoid;
                page-break-after: auto;
            }
        }
        
        @media screen {
            body {
                background-color: #f3f4f6;
                padding: 20px;
            }
            
            .print-container {
                max-width: 210mm;
                margin: 0 auto;
                background: white;
                padding: 20mm 15mm;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            }
        }
        
        body {
            font-family: Arial, sans-serif;
            font-size: 9pt;
            color: #000000;
            margin: 0;
            padding: 0;
        }
        
        /* School Name Header - Dark Bold Red, Centered */
        .school-header {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            color: #8B0000;
            margin: 0;
            padding: 5mm 0 3mm 0;
            border-bottom: 3px solid #8B0000;
            gap: 2px;
        }

        .school-logo-container {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 15px;
            margin-bottom: 5px;
        }

        .school-logo {
            max-height: 80px;
            width: auto;
        }

        .school-name {
            font-size: 22pt;
            font-weight: bold;
            margin: 0;
            text-transform: uppercase;
            line-height: 1;
        }

        .branch-info {
            font-size: 10pt;
            color: #000000;
            font-weight: bold;
            margin-top: 2px;
        }
        
        .content {
            margin-top: 0 !important;
            padding-top: 0;
        }
        
        .report-title {
            text-align: center;
            font-size: 12pt;
            font-weight: bold;
            color: #000000;
            margin: 2mm 0 4mm 0;
            text-decoration: underline;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 5mm 0;
            font-size: 9pt;
            color: #000000;
        }
        
        th, td {
            border: 1px solid #000000;
            padding: 4pt 3pt;
            color: #000000;
            text-align: left;
        }
        
        th {
            font-weight: bold;
            background-color: #FFFFFF;
        }
        
        .text-center {
            text-align: center;
        }
        
        .text-right {
            text-align: right;
        }
    </style>
    @yield('styles')
</head>
<body style="font-family: Arial, sans-serif; font-size: 9pt; color: #000000; margin-top: 0;">
    <!-- Screen View Controls -->
    <div class="no-print" style="margin-bottom: 20px; text-align: center;">
        <button onclick="window.print()" style="padding: 10px 20px; background: #4F46E5; color: white; border: none; border-radius: 5px; font-weight: bold; cursor: pointer; margin-right: 10px;">
            🖨️ Print / Save as PDF
        </button>
        <button onclick="window.open('', '_self', ''); window.close();" style="padding: 10px 20px; background: #6B7280; color: white; border: none; border-radius: 5px; font-weight: bold; cursor: pointer;">
            ✕ Close
        </button>
    </div>
    
    <!-- School Name Header -->
    <div class="school-header">
        <div class="school-logo-container">
            @php $printDiskLogo = \App\Support\BrandHelper::diskLogoPath(); @endphp
            @if(file_exists($printDiskLogo))
                <img src="{{ asset(str_replace(public_path() . DIRECTORY_SEPARATOR, '', $printDiskLogo)) }}" class="school-logo" alt="Logo">
            @endif
            <h1 class="school-name">{{ strtoupper(\App\Support\BrandHelper::name()) }}</h1>
        </div>
        @if(isset($branch))
            <div class="branch-info">
                {{ $branch->address ?? '' }} @if(($branch->address ?? '') && ($branch->phone ?? '')) | @endif Phone: {{ $branch->phone ?? '' }}
            </div>
        @elseif(isset($student) && ($student instanceof \App\Models\Student) && $student->branch)
            <div class="branch-info">
                {{ $student->branch->address ?? '' }} @if(($student->branch->address ?? '') && ($student->branch->phone ?? '')) | @endif Phone: {{ $student->branch->phone ?? '' }}
            </div>
        @endif
    </div>
    
    <!-- Main Content -->
    <div class="print-container">
        <div class="content" style="margin-top: 0 !important; padding-top: 0;">
            <h2 class="report-title">@yield('report_title')</h2>
            
            @yield('content')
            
            @yield('summary')
        </div>
    </div>
    
    <!-- Auto Print Script -->
    <script>
        window.onload = function() {
            setTimeout(function() {
                window.print();
            }, 250);
        };
    </script>
</body>
</html>
