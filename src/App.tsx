import { useEffect, useState } from "react";

const MAX_IMAGES = 9;
type GiphyResponse = {
  data: {
    images: {
      fixed_height: {
        url: string;
      };
    };
  }[];
};

function shuffleImages(images: string[]) {
  const copys = [...images];
  for (let i = 0; i < copys.length; i++) {
    const j = Math.floor(Math.random() * images.length);
    [copys[i], copys[j]] = [copys[j], copys[i]];
  }
  return copys;
}

export default function App() {
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [images, setImages] = useState<string[]>([]);
  const [alreadyClickedImages, setAlreadyClickedImages] = useState<string[]>(
    [],
  );
  const [canTry, setCanTry] = useState<boolean>(true);

  useEffect(() => {
    if (images.length === 0 && canTry) {
      try {
        const offset = Math.floor(Math.random() * 1000);
        const GIPHY_URL = `https://api.giphy.com/v1/gifs/search?api_key=B3x6H1JGy4ZX5ILUQ3tqbPxWC40uUxwb&limit=${MAX_IMAGES}&q=animals&offset=${offset}&rating=g&lang=en`;

        async function getNewImages() {
          const response = await fetch(GIPHY_URL);
          if (!response.ok) {
            setCanTry(false);
            console.log(response);
          }
          const result: GiphyResponse = await response.json();
          setImages(result.data.map((gif) => gif.images.fixed_height.url));
        }
        getNewImages();
      } catch {
        setCanTry(false);
      }
    }
  }, [images, canTry]);

  function handleClick(url: string) {
    // on fail
    if (alreadyClickedImages.includes(url)) {
      if (score > bestScore) {
        setBestScore(score);
      }
      setScore(0);
      setImages([]); // makes sure that effect runs
      return;
    }

    setScore(score + 1);
    const newAlreadyClicked = [...alreadyClickedImages, url];

    // if all images have been clicked, get new Images, keep score
    if (newAlreadyClicked.length === images.length) {
      setScore(score + 1);
      setImages([]);
      setAlreadyClickedImages([]);
      return;
    }

    setAlreadyClickedImages(newAlreadyClicked);
    setImages(shuffleImages(images));
  }

  return (
    <>
      <h1 className="text-3xl">Memory Card Game</h1>
      <h2 className="text-2xl">
        Get points for <em>not</em> clicking a card twice
      </h2>
      <div className="flex flex-col">
        <span>Score: {score}</span>
        <span>Best score: {bestScore}</span>
      </div>
      <div className="grid grid-cols-3 grid-rows-3 gap-5">
        {images.length !== 0 ? (
          images.map((url) => (
            <img
              key={url}
              className="max-h-50 rounded-xl shadow-2xl"
              onClick={() => handleClick(url)}
              src={url}
            />
          ))
        ) : (
          <button onClick={() => setCanTry(true)}>
            Something went wrong. Try loading images again.
          </button>
        )}
      </div>
    </>
  );
}
