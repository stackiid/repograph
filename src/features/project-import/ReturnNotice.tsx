import { Button } from "@/shared/ui/controls/Button";
import { Link } from "@/shared/ui/controls/Link";
export function ReturnNotice({ resume, cold }: { resume?: () => void; cold: boolean }) {
  if (!resume && !cold) return null;
  return (
    <div className="rg-return">
      {resume ? (
        <>
          <span>Your map is still open in this tab. Opening another project replaces it.</span>
          <Button onClick={resume}>Resume workspace</Button>
        </>
      ) : (
        <>
          <span>
            A workspace link cannot restore unsaved files. Open a saved project or import a source
            below.
          </span>
          <Link href="#saved">View saved projects</Link>
        </>
      )}
    </div>
  );
}
