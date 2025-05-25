import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { fetchSingleUser, removeVerseFromFavorites } from "./userSlice";
import EditUser from "./EditProfile";
import "./user.css";


const User = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const loggedIn = useSelector(state => !!state.auth.me.id);


    useEffect(() => {
        dispatch(fetchSingleUser(id));
    }, []);

    const user = useSelector(state => state.user.user);

    return (
        <div className="user-container">
            <div className="profile-links">
            <Link to={"/home"}>Home</Link>
            <Link to={`/user/edit/${id}`}>Edit Profile</Link>
            </div>
            {loggedIn ? (
                <div className="profile-container">
                <img className="profile-pic" src={user.photo} alt="profile-pic" />
                <h2 className="username">The Lord Be With You, {user.name}</h2>
                <ul className="favorites-list">
                    {user.favorites && user.favorites.map((fav, index) => (
                        <li key={index} className="favorite-item">{fav} <button className="delete-button" onClick={() => dispatch(removeVerseFromFavorites({ id: user.id, verse: fav }))}>| Delete |</button></li>
                    ))}
                </ul>
            </div>
            ) : (
                null
            )}
        </div>
    )
};

export default User;