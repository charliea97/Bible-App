import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { fetchSingleUser, removeVerseFromFavorites } from "./userSlice";
import EditUser from "./EditProfile";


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
            <Link to={"/home"}>Home</Link>
            <Link to={`/user/edit/${id}`}>Edit Profile</Link>
            {loggedIn ? (
                <div>
                <img src={user.photo} alt="profile-pic" />
                <h2>{user.name}</h2>
                <ul>
                    {user.favorites && user.favorites.map((fav, index) => (
                        <li key={index}>{fav} <button onClick={() => dispatch(removeVerseFromFavorites({ id: user.id, verse: fav }))}>Delete</button></li>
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