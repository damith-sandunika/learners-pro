<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Payment Receipt - {{ $payment->receipt_no ?? $payment->id }}</title>
    <style>
        @page {
            size: 80mm auto;
            margin: 0;
        }
        body {
            width: 100%;
            max-width: 80mm;
            margin: 0;
            padding: 2mm; /* Reduced padding to maximize space */
            font-family: 'Inter', 'Segoe UI', Roboto, sans-serif;
            font-size: 10pt;
            color: #000000;
            line-height: 1.4;
        }
        .text-center { text-align: center; }
        .font-bold { font-weight: bold; }
        .border-b { border-bottom: 2px solid #000; }
        .border-t { border-top: 1px dashed #000; }
        .my-2 { margin-top: 3mm; margin-bottom: 3mm; }
        .my-4 { margin-top: 5mm; margin-bottom: 5mm; }
        .mb-1 { margin-bottom: 1mm; }
        .flex { display: flex; }
        .justify-between { justify-content: space-between; }
        .w-full { width: 100%; }
        .uppercase { text-transform: uppercase; }
        
        .header-title {
            color: #000000;
            font-size: 11pt;
            margin-bottom: 1mm;
            white-space: nowrap;
        }
        
        .total-section {
            font-size: 10pt;
            padding: 2mm 0;
        }
        
        .btn-container {
            display: flex;
            gap: 10px;
            justify-content: center;
            margin-bottom: 5mm;
        }
        
        .btn {
            padding: 8px 20px;
            border-radius: 5px;
            border: none;
            cursor: pointer;
            font-weight: bold;
            font-size: 10pt;
        }
        
        .btn-print {
            background-color: #000;
            color: white;
        }
        
        .btn-close {
            background-color: #555;
            color: white;
        }
        @media print {
            .no-print { display: none !important; }
            body { 
                padding: 5px !important; 
                margin: 0 !important; 
            }
            @page {
                margin: 0;
            }
            html, body {
                height: 100%;
                overflow: hidden;
            }
        }
    </style>
</head>
<body>
    <div class="no-print btn-container">
        <button class="btn btn-print" onclick="window.print()">Print Receipt</button>
        <button class="btn btn-close" onclick="window.open('', '_self', ''); window.close();">Close</button>
    </div>

    <div class="text-center">
        <!-- Logo Image -->
        <img src="/images/reciptlogo.png" alt="Logo" style="width: 45mm; max-width: 80%; height: auto; margin: 0 auto 2mm auto; display: block;" onerror="this.style.display='none'">
        
        <div class="header-title font-bold uppercase">
            {{ strtoupper(\App\Support\BrandHelper::name()) }}
        </div>
        <div class="font-bold uppercase" style="color: #000; font-size: 10pt; margin-bottom: 1mm;">
            {{ $student->branch->name ?? 'MAIN BRANCH' }}
        </div>
        
        @if(isset($student->branch))
            <div style="font-size: 8pt; margin-bottom: 0.5mm;">
                {{ $student->branch->address }}
            </div>
            <div style="font-size: 8pt; margin-bottom: 2mm;">
                Tel: {{ $student->branch->phone }}
            </div>
        @endif
        
        <div class="font-bold uppercase" style="font-size: 10pt; text-decoration: underline; margin-top: 2mm;">Payment Receipt</div>
    </div>

    <div class="border-b my-2"></div>

    <div class="my-2">
        <div class="flex justify-between">
            <span>Receipt No:</span>
            <span class="font-bold">RCT-{{ str_pad($payment->id, 6, '0', STR_PAD_LEFT) }}</span>
        </div>
        <div class="flex justify-between">
            <span>Date:</span>
            <span>{{ \Carbon\Carbon::parse($payment->payment_date)->format('Y-m-d') }}</span>
        </div>
    </div>

    <div class="border-t my-2"></div>

    <div class="my-2">
        <div class="mb-1 font-bold">Student Details</div>
        <div class="flex justify-between">
            <span>Name:</span>
            <span class="font-bold">{{ $student->full_name }}</span>
        </div>
        @if($student->index_number)
        <div class="flex justify-between">
            <span>Index Number:</span>
            <span>{{ $student->index_number }}</span>
        </div>
        @endif
        @if($student->nic)
        <div class="flex justify-between">
            <span>NIC:</span>
            <span>{{ $student->nic }}</span>
        </div>
        @endif
    </div>

    <div class="border-t my-2"></div>

    <div class="my-2">
        <div class="mb-1 font-bold">Payment Information</div>
        <div class="flex justify-between">
            <span>Method:</span>
            <span>{{ $payment->payment_method ?? 'Cash' }}</span>
        </div>
        @if($payment->remarks)
        <div class="my-2">
            <span class="font-bold">Remarks:</span> {{ $payment->remarks }}
        </div>
        @endif
    </div>

    <div class="border-t my-4"></div>

    <div class="total-section">
        <div class="flex justify-between font-bold">
            <span>COURSE FEE:</span>
            <span>LKR {{ number_format($student->package_price, 2) }}</span>
        </div>
        <div class="flex justify-between font-bold">
            <span>AMOUNT PAID:</span>
            <span>LKR {{ number_format($payment->amount, 2) }}</span>
        </div>
    </div>

    <div class="total-section font-bold" style="border-top: 1px solid #000; margin-top: 1mm;">
        <div class="flex justify-between">
            <span>NEW BALANCE:</span>
            <span>
                LKR {{ number_format($new_balance, 2) }}
            </span>
        </div>
    </div>

    <div class="border-t my-4"></div>

    <div class="text-center" style="font-size: 8pt;">
        <p>Thank you for your payment!</p>
        <p class="my-2">This is a system generated receipt.</p>
        <p style="font-size: 7pt; color: #555;">Powered by SL Digital System</p>
    </div>

    <script>
        window.onload = function() {
            window.print();
            // Optional: Close the tab automatically after the print dialog finishes
            window.onafterprint = function() {
                window.close();
            };
            // Fallback for browsers that don't support onafterprint
            setTimeout(function() { window.close(); }, 3000);
        };
    </script>
</body>
</html>
