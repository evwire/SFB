import { getRegionalSiteData } from "@/lib/data";
import { getFeed, getCoverageArticles } from "@/lib/feed";
import { attachCoverage } from "@/lib/coverage";
import { publicChanges, publicSiteData } from "@/lib/public-site";
import RegionApp from "@/components/RegionApp";
import type { LatestChanges, SiteData } from "@/lib/types";
import latestChanges from "../../../../data/latest-changes.json";

function withCoverage(data: SiteData, articles: Awaited<ReturnType<typeof getCoverageArticles>>["items"]): SiteData {
  const attached = attachCoverage(data.sites, articles);
  return { ...data, sites: attached.sites };
}

function asOfLabel(generated: string) {
  try {
    return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Athens" }).format(new Date(generated));
  } catch {
    return generated;
  }
}

export default async function Page() {
  const { us, europe, usUpcoming, europeUpcoming } = await getRegionalSiteData();
  const feed = await getFeed(12);
  const coverage = await getCoverageArticles();

  const usCovered = publicSiteData(withCoverage(us, coverage.items), asOfLabel(us.generated));
  const europeCovered = publicSiteData(withCoverage(europe, coverage.items), asOfLabel(europe.generated));
  const usUpcomingCovered = publicSiteData(withCoverage(usUpcoming, coverage.items), asOfLabel(usUpcoming.generated));
  const europeUpcomingCovered = publicSiteData(withCoverage(europeUpcoming, coverage.items), asOfLabel(europeUpcoming.generated));

  const allSites = [...usCovered.sites, ...europeCovered.sites].filter((s) => s.siteClass === "SfB");

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Dataset",
        name: "Tesla customer-owned Superchargers, US and Europe",
        description:
          "Open Superchargers Tesla lists as customer-owned, plus upcoming third-party Superchargers Tesla marks as coming soon.",
        creator: { "@type": "Organization", name: "EVwire", url: "https://evwire.com" },
        url: "https://sfb.evwire.com",
        isAccessibleForFree: true,
        dateModified: (us.generated ?? "").slice(0, 10),
      },
      {
        "@type": "ItemList",
        name: "Customer-owned Tesla Superchargers (open)",
        numberOfItems: allSites.length,
        itemListElement: allSites.slice(0, 200).map((s, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "Place",
            name: s.name,
            url: s.sourceUrl,
            ...(s.lat != null && s.lng != null
              ? { geo: { "@type": "GeoCoordinates", latitude: s.lat, longitude: s.lng } }
              : {}),
            address: {
              "@type": "PostalAddress",
              addressCountry: s.country ?? (s.state.length === 2 && s.state !== s.state.toLowerCase() ? s.state : "US"),
              addressRegion: s.state,
              ...(s.city ? { addressLocality: s.city } : {}),
              ...(s.address ? { streetAddress: s.address } : {}),
            },
          },
        })),
      },
    ],
  };

  return (
    <>
      <RegionApp
        us={usCovered}
        europe={europeCovered}
        usUpcoming={usUpcomingCovered}
        europeUpcoming={europeUpcomingCovered}
        feed={feed}
        changes={publicChanges(latestChanges as unknown as LatestChanges)}
        coverageNote={{
          source: coverage.source,
          asOf: coverage.asOf,
          tagCount: coverage.items.length,
          tagUrl: coverage.tagUrl,
        }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
