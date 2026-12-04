import { useEffect, useState } from "react";

const MAX_IMAGES = 9;

const GIPHY_URL = `https://api.giphy.com/v1/gifs/search?api_key=B3x6H1JGy4ZX5ILUQ3tqbPxWC40uUxwb&q=cats&limit=${MAX_IMAGES}&offset=0&rating=g&lang=en`;

type GiphyResponse = {
  data: {
    url: string;
  }[];
};

function shuffleImages(images: string[]) {
  const copys = [...images];
  for (let i = 0; i < copys.length; i++) {
    const j = Math.floor(Math.random() * images.length);
    [copys[i], copys[j]] = [copys[j], copys[i]];
  }
}

export default function App() {
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [images, setImages] = useState<string[]>([]);
  const [alreadyClickedImages, setAlreadyClickedImages] = useState<string[]>(
    [],
  );

  if (images.length === 0) {
    // I get a type error here
    useEffect(async () => {
      const response = await fetch(GIPHY_URL);
      const result: GiphyResponse = await response.json();
      setImages(result.data.map((gif) => gif.url));
    });
  }

  function handleClick(e /* How to type this? */, url: string) {
    const newAlreadyClickedImages = [...alreadyClickedImages, url];

    // fail
    if (alreadyClickedImages.length === newAlreadyClickedImages.length) {
      if (score > bestScore) {
        setBestScore(score);
      }
      setScore(0);
      setImages([]); // makes sure that effect runs
      return;
    }

    // get new Images, keep score
    if (alreadyClickedImages.length === MAX_IMAGES) {
      setScore(score + 1);
      setImages([]);
    }
  }

  return (
    <>
      <h1>Memory Card Game</h1>
      <h2>
        Get points for <em>not</em> clicking a card twice
      </h2>
      <div>
        <span>Score: {score}</span>
        <span>Best score: {bestScore}</span>
      </div>
      <div className="grid grid-cols-3 grid-rows-3 gap-5">
        {images.map((url) => (
          <img
            className="height-100 width-100 rounded-xl shadow-2xl"
            onClick={(e) => handleClick(e, url)}
            src={url}
          />
        ))}
      </div>
    </>
  );
}
