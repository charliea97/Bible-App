import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router";
import { fetchRandomBibleVerse } from "./homeSlice";
import { logout } from "../Auth/authSlice";
import { addVerseToFavorites } from "../User/userSlice";

const Home = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const verse = useSelector(state => state.bible.verse);
    const loggedIn = useSelector(state => !!state.auth.me.id);
    const me = useSelector(state => state.auth.me);

    const logoutAndRedirect = () => {
        dispatch(logout());
        navigate("/login")
    }

    useEffect(() => {
        dispatch(fetchRandomBibleVerse());
    }, [dispatch]);

    const handleRefreshVerse = () => {
        dispatch(fetchRandomBibleVerse());
    }

    const handleAddVerse = () => {
        dispatch(addVerseToFavorites({ id: me.id, verse}))
    }

    return (
        <div className="home-container">
            <div>
                {loggedIn ? (
                    <div>
                        <Link to={`/user/${me.id}`}>Profile</Link>
                        <Link onClick={logoutAndRedirect}>Logout</Link>
                        {verse.random_verse && (
                <div key={verse.random_verse.book.id}>
                    <h1>{verse.random_verse.book}</h1>
                    <h2>{verse.random_verse.text}</h2>
                    <div className="verse-buttons">
                        <button className="favorite-button" onClick={() => handleAddVerse()}>Favorite</button>
                        <button className="refresh-button" onClick={() => handleRefreshVerse()}>Refresh</button>
                    </div>
                </div>
            )}
                    </div>
                ) : (
                    <div>
                        <Link to={`/login`}>Login</Link>
                        <Link to={`/signup`}>Sign Up</Link>
                        {verse.random_verse && (
                <div key={verse.random_verse.book.id}>
                    <h1>{verse.random_verse.book}</h1>
                    <h2>{verse.random_verse.text}</h2>
                    <div>
                        <button className="refresh-button" onClick={() => handleRefreshVerse()}>Refresh</button>
                    </div>
                </div>
            )}
                    </div>
                )}
            </div>
        </div>
    )
}

export default Home;