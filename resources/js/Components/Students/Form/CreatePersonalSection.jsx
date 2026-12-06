import GlassInput from '@/Components/GlassInput';
import GlassTextarea from '@/Components/GlassTextarea';

export default function CreatePersonalSection({ data, setData, errors }) {
    return (
        <div>
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <GlassInput
                    label="Index Number"
                    name="index_number"
                    type="text"
                    value={data.index_number}
                    onChange={(e) => setData('index_number', e.target.value)}
                    error={errors.index_number}
                    required
                    helpText="Unique identifier for the student (required)"
                />
                <GlassInput
                    label="Full Name"
                    name="full_name"
                    type="text"
                    value={data.full_name}
                    onChange={(e) => setData('full_name', e.target.value)}
                    error={errors.full_name}
                    required
                />
                <GlassInput
                    label="NIC Number"
                    name="nic"
                    type="text"
                    value={data.nic}
                    onChange={(e) => setData('nic', e.target.value)}
                    placeholder="123456789V or 123456789012"
                    error={errors.nic}
                />
                <GlassInput
                    label="Medical Report Number"
                    name="medical_report_number"
                    type="text"
                    value={data.medical_report_number}
                    onChange={(e) => setData('medical_report_number', e.target.value)}
                    placeholder="Optional"
                    error={errors.medical_report_number}
                />
                <GlassInput
                    label="BC Number"
                    name="bc_number"
                    type="text"
                    value={data.bc_number}
                    onChange={(e) => setData('bc_number', e.target.value)}
                    placeholder="Optional"
                    error={errors.bc_number}
                />
                <GlassInput
                    label="Phone Number"
                    name="phone"
                    type="text"
                    value={data.phone}
                    onChange={(e) => setData('phone', e.target.value)}
                    error={errors.phone}
                />
                <GlassInput
                    label="Email Address"
                    name="email"
                    type="email"
                    value={data.email || ''}
                    onChange={(e) => setData('email', e.target.value)}
                    placeholder="student@example.com"
                    error={errors.email}
                />
                <GlassInput
                    label="Date of Birth"
                    name="date_of_birth"
                    type="date"
                    value={data.date_of_birth}
                    onChange={(e) => setData('date_of_birth', e.target.value)}
                    error={errors.date_of_birth}
                />
                <div className="md:col-span-2">
                    <GlassTextarea
                        label="Address"
                        name="address"
                        value={data.address}
                        onChange={(e) => setData('address', e.target.value)}
                        rows={3}
                        error={errors.address}
                    />
                </div>
            </div>
        </div>
    );
}
