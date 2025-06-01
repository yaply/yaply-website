interface SiteSettingsDashboardProps {
  websiteName?: string;
}

const SiteSettingsDashboard = ({ websiteName }: SiteSettingsDashboardProps) => (
  <div className="border rounded-lg p-6 shadow-lg bg-card">
    <h3 className="text-xl font-semibold mb-4">Site Settings Config for {websiteName || "your site"}</h3>
    <p className="text-muted-foreground">
      Configure various settings specific to this website integration.
    </p>
    <div className="mt-6 p-4 border-dashed border-2 border-border rounded-md min-h-[200px] flex items-center justify-center">
      <p className="text-muted-foreground">UNIQUE TEXT: Configuration options for this site will be here.</p>
    </div>
  </div>
);

export default SiteSettingsDashboard;