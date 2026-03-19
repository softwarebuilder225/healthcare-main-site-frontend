import { PrivateContact } from "@/types/sites/profile";
import {
  MailOutlined,
  PhoneOutlined,
  MobileOutlined,
  BankOutlined,
  SolutionOutlined,
  UserOutlined,
} from "@ant-design/icons";

interface PrivateContactCardProps {
  contact: PrivateContact;
}

interface ContactRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
}

function ContactRow({ icon, label, value, href }: ContactRowProps) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 shrink-0 text-gray-400">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        {href ? (
          <a
            href={href}
            className="text-sm font-medium text-blue-600 hover:underline truncate"
          >
            {value}
          </a>
        ) : (
          <p className="text-sm font-medium text-gray-800 truncate">{value}</p>
        )}
      </div>
    </div>
  );
}

export default function PrivateContactCard({
  contact,
}: PrivateContactCardProps) {
  const {
    display_name,
    title,
    role,
    job_title,
    email,
    phone,
    mobile_phone,
    department,
    tags,
    is_active,
  } = contact;

  const hasContactInfo = email || phone || mobile_phone;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <UserOutlined className="text-base" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-900 leading-tight">
              {title ? `${title} ${display_name}` : display_name}
            </h3>
            {(job_title || role) && (
              <p className="text-sm text-gray-500">{job_title ?? role}</p>
            )}
          </div>
        </div>

        {/* Active badge */}
        <span
          className={`shrink-0 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
            is_active
              ? "bg-green-100 text-green-700"
              : "bg-gray-100 text-gray-500"
          }`}
        >
          {is_active ? "Active" : "Inactive"}
        </span>
      </div>

      {/* Contact info */}
      {hasContactInfo && (
        <div className="mb-4 space-y-2.5 border-t border-gray-100 pt-4">
          {email && (
            <ContactRow
              icon={<MailOutlined />}
              label="Email"
              value={email}
              href={`mailto:${email}`}
            />
          )}
          {phone && (
            <ContactRow
              icon={<PhoneOutlined />}
              label="Phone"
              value={phone}
              href={`tel:${phone}`}
            />
          )}
          {mobile_phone && (
            <ContactRow
              icon={<MobileOutlined />}
              label="Mobile"
              value={mobile_phone}
              href={`tel:${mobile_phone}`}
            />
          )}
        </div>
      )}

      {/* Department / Role */}
      {(department || role) && (
        <div className="mb-4 space-y-2.5 border-t border-gray-100 pt-4">
          {department && (
            <ContactRow
              icon={<BankOutlined />}
              label="Department"
              value={department}
            />
          )}
          {role && (
            <ContactRow icon={<SolutionOutlined />} label="Role" value={role} />
          )}
        </div>
      )}

      {/* Tags */}
      {tags && tags.length > 0 && (
        <div className="border-t border-gray-100 pt-4">
          <p className="mb-2 text-xs text-gray-500">Tags</p>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
