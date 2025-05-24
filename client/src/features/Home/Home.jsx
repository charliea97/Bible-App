import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router";
import { fetchRandomBibleVerse } from "./homeSlice";
import { logout } from "../Auth/authSlice";
import { addVerseToFavorites } from "../User/userSlice";
import "./home.css";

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
        dispatch(fetchRandomBibleVerse());
    }

    return (
        <div className="home-container">
            <div>
                {loggedIn ? (
                    <div className="inner-home-container">
                        <div className="home-links">
                        <Link to={`/user/${me.id}`}>Profile</Link>
                        <Link onClick={logoutAndRedirect}>Logout</Link>
                        </div>
                        {verse.random_verse && (
                <div key={verse.random_verse.book.id} className="content-container">
                    <h1 className="verse-head">{verse.random_verse.book} {verse.random_verse.chapter}:{verse.random_verse.verse}</h1>
                    <p>{verse.random_verse.text}</p>
                    <div className="verse-buttons">
                        <button className="favorite-button" onClick={() => handleAddVerse()}>
                            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/f/f1/Heart_coraz%C3%B3n.svg/1200px-Heart_coraz%C3%B3n.svg.png" alt="favorite-button" />
                        </button>
                        <button className="refresh-button" onClick={() => handleRefreshVerse()}>
                            <img src="https://holysepulchre.org/wp-content/uploads/Crucifix.png" alt="cross-image" />
                        </button>
                    </div>
                </div>
            )}
                    </div>
                ) : (
                    <div className="inner-home-container">
                        <div className="home-links">
                        <Link to={`/login`}>Login</Link>
                        <Link to={`/signup`}>Sign Up</Link>
                        </div>
                        {verse.random_verse && (
                <div key={verse.random_verse.book.id} className="content-container">
                    <h1 clasName="verse-head">{verse.random_verse.book} {verse.random_verse.chapter}:{verse.random_verse.verse}</h1>
                    <p>{verse.random_verse.text}</p>
                    <div className="verse-buttons">
                        <button className="refresh-button" onClick={() => handleRefreshVerse()}>
                            <img src="https://holysepulchre.org/wp-content/uploads/Crucifix.png" alt="cross-image" />
                        </button>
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