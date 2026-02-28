<x-mail::message>
# Daily Summary Report
**Branch:** {{ $data['branch_name'] }}  
**Date:** {{ $data['date'] }}  
**Closed By:** {{ $data['closed_by'] }}  

---

<x-mail::panel>
### 📈 Overview
- **New Registrations:** {{ $data['registrations_count'] }} Students
- **Total Income:** LKR {{ number_format($data['total_income'], 2) }}
- **Total Expenses:** LKR {{ number_format($data['total_expenses'], 2) }}
</x-mail::panel>

### ⚖️ Net Financial Balance
**LKR {{ number_format($data['net_balance'], 2) }}** 
*(Income - Expenses)*

---

### 🏍️ Training & Examinations
- **Total Trials Today:** {{ $data['trials_count'] }}
- **Total Exams Today:** {{ $data['exams_count'] }}
- **Total Practical Sessions:** {{ $data['practices_count'] }}
- **Instructors Involved:** {{ $data['instructors_involved'] }}

---

### 💸 Expenses Breakdown
@if(count($data['expenses_list']) > 0)
<x-mail::table>
| Category       | Description         | Amount (LKR)  |
| :------------- |:--------------------| --------:|
@foreach($data['expenses_list'] as $exp)
| {{ $exp['category'] }} | {{ $exp['description'] ?? '-' }} | {{ number_format($exp['amount'], 2) }} |
@endforeach
</x-mail::table>
@else
*No expenses recorded for today.*
@endif

<br>
Thanks,<br>
**{{ config('app.name') }} Team**
</x-mail::message>
