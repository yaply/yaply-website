interface AnalyticsDashboardProps {
  websiteName?: string;
}

const AnalyticsDashboard = ({ websiteName }: AnalyticsDashboardProps) => (
  <div className="border rounded-lg p-6 shadow-lg bg-card">
    <h3 className="text-xl font-semibold mb-4">Analytics Data for {websiteName || "your site"}</h3>
    <p className="text-muted-foreground">
      View traffic, engagement, and other key metrics for your website.
    </p>
    <div className="mt-6 p-4 border-dashed border-2 border-border rounded-md min-h-[200px] flex items-center justify-center">
      <p className="text-muted-foreground">UNIQUE TEXT: Analytics charts and data will be displayed here.</p>
    </div>
  </div>
);

export default AnalyticsDashboard;