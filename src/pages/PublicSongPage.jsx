import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReadOnlyScore from "../components/ReadOnlyScore";
import { getPublicOfficialScore } from "../services/officialLibraryService";

function PublicSongPage() {
  const { songId } = useParams();
  const [score, setScore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPublicSong() {
      setLoading(true);
      setError("");

      try {
        const result = await getPublicOfficialScore(songId);

        if (!result) {
          setError("找不到可公開查看的樂譜。");
          return;
        }

        setScore(result.score);
      } catch (loadError) {
        console.error("Failed to load public song.", loadError);
        setError("公開樂譜讀取失敗。");
      } finally {
        setLoading(false);
      }
    }

    loadPublicSong();
  }, [songId]);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 text-softWhite sm:px-6 lg:px-8">
      <div className="mb-4 flex items-center justify-between gap-4">
        <Link className="font-bold text-gold" to="/">
          Musician Tools
        </Link>
      </div>

      {loading ? (
        <section className="rounded-lg border border-gold/20 bg-panelBlack p-6 text-mutedGray">
          讀取中...
        </section>
      ) : null}

      {error ? (
        <section className="rounded-lg border border-gold/20 bg-panelBlack p-6">
          <h1 className="text-2xl font-bold text-gold">無法開啟樂譜</h1>
          <p className="mt-3 text-mutedGray">{error}</p>
        </section>
      ) : null}

      {score ? <ReadOnlyScore score={score} /> : null}
    </main>
  );
}

export default PublicSongPage;
