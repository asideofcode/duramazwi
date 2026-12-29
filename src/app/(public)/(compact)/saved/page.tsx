import SearchBar from "@/component/search-bar.component";
import { createMetadata } from "@/utils/metadata";
import SavedClient from "./saved-client";

export const dynamic = "force-static";

export const metadata = createMetadata({
  title: "Saved words | Shona Dictionary",
  description: "Shona words you have saved in this browser.",
  alternates: { canonical: "https://shonadictionary.com/saved" },
  robots: { index: false },
});

export default function SavedPage() {
  return (
    <div>
      <header>
        <div id="search-bar">
          <SearchBar />
        </div>
      </header>
      <SavedClient />
    </div>
  );
}
