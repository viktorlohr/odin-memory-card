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
  const [canTry, setCanTry] = useState<boolean>(false);

  const [btnText, setBtnText] = useState("Load Images");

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
      setCanTry(false);
      setBtnText("Too bad! Click to load new images.");
      return;
    }

    setScore(score + 1);
    const newAlreadyClicked = [...alreadyClickedImages, url];

    // if all images have been clicked, get new Images, keep score
    if (newAlreadyClicked.length === images.length) {
      setScore(score + 1);
      setImages([]);
      setAlreadyClickedImages([]);
      setCanTry(false);
      setBtnText(
        "Success! Click here to load new images and continue increasing your score.",
      );
      return;
    }

    setAlreadyClickedImages(newAlreadyClicked);
    setImages(shuffleImages(images));
  }

  return (
    <div className="p-5 flex flex-col">
      <div className="flex justify-between p-5">
        <div className="flex flex-col">
          <h1 className="text-3xl">Memory Card Game</h1>
          <h2 className="text-2xl">
            Get points for <em>not</em> clicking an image twice!
          </h2>
        </div>

        <div className="flex flex-col">
          <span>Score: {score}</span>
          <span>Best score: {bestScore}</span>
        </div>
      </div>
      {images.length !== 0 && canTry ? (
        <div className="grid grid-cols-3 grid-rows-3 gap-5 p-5 place-items-center">
          {" "}
          {images.map((url) => (
            <img
              key={url}
              className="max-h-50 rounded-xl shadow-2xl"
              onClick={() => handleClick(url)}
              src={url}
            />
          ))}
        </div>
      ) : (
        <div className="flex justify-center">
          <button
            className="rounded-xl shadow-xl bg-sky-700 p-4 max-w-100"
            onClick={() => setCanTry(true)}
          >
            {btnText}
          </button>
        </div>
      )}
    </div>
  );
}
