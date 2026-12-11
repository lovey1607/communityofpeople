// app/cities/layout.tsx — the coverage map sits inside the CoP chrome.
import CommunitiesLayout from '../communities/layout';

export default function CitiesLayout({ children }: { children: React.ReactNode }) {
  return <CommunitiesLayout>{children}</CommunitiesLayout>;
}
