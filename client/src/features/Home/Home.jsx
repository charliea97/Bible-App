import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import { fetchRandomBibleVerse } from "./homeSlice";

const Home = () => {
    const dispatch = useDispatch();
    const verse = useSelector(state => state.bible.verse);

    useEffect(() => {
        dispatch(fetchRandomBibleVerse());
    }, [dispatch]);

    const handleRefreshVerse = () => {
        dispatch(fetchRandomBibleVerse());
    }

    return (
        <div className="home-container">
            {verse.random_verse && (
                <div key={verse.random_verse.book.id}>
                    <h1>{verse.random_verse.book}</h1>
                    <h2>{verse.random_verse.text}</h2>
                </div>
            )}
            <button onClick={() => handleRefreshVerse()}>Refresh</button>
        </div>
    )
}

export default Home;