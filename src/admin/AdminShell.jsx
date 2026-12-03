import DashboardLayout from "../dashboard/DashboardLayout";
import { getMessages } from "../utils/messages";

// Admin sidebar + header, used by the admin dashboard and every table page.
function AdminShell({ active, title, subtitle, actions, children }) {
    const unread = getMessages().filter((m) => !m.read).length;

    const tabs = [
        { key: "overview", icon: "dashboard", label: "Overview", to: "/admin-dashboard" },
        { key: "enquiries", icon: "inbox", label: "All enquiries", to: "/admin-dashboard?tab=enquiries" },
        { key: "messages", icon: "mail", label: "Contact messages", to: "/admin-dashboard?tab=messages", badge: unread || "" },
        { key: "buyers", icon: "users", label: "Buyers", to: "/buyer", group: "Manage data" },
        { key: "sellers", icon: "building", label: "Sellers", to: "/seller" },
        { key: "properties", icon: "home", label: "Properties", to: "/property" },
        { key: "locations", icon: "pin", label: "Locations", to: "/location" },
        { key: "types", icon: "tag", label: "Property types", to: "/property-type" },
        { key: "enquiryTable", icon: "message", label: "Enquiry table", to: "/enquiry" },
        { key: "reviews", icon: "star", label: "Reviews", to: "/review" },
    ];

    return (
        <DashboardLayout
            roleLabel="Admin" userName="Administrator" userEmail="Full access"
            tabs={tabs} active={active} title={title} subtitle={subtitle} actions={actions}
        >
            {children}
        </DashboardLayout>
    );
}

export default AdminShell;
