import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { editSinglePlayer } from "./userSlice";
import { Link } from "react-router";

const EditUser = () => {
    const dispatch = useDispatch();
    const user = useSelector(state => state.auth.me);
    const [name, setName] = useState(user.name);
    const [password, setPassword] = useState(user.password);
    const [photo, setPhoto] = useState(user.photo);

    const handleSubmit = (e) => {
        e.preventDefault();

        dispatch(
            editSinglePlayer({
                id: user.id,
                name: name,
                password: password,
                photo: photo
            })
        );
    };

    return (
        <div className="edit-user-container">
            <header>
                <Link to="/home">Home</Link>
            </header>
            <div className="edit-user-form">
                <h1>Edit Your Profile</h1>
                <form onSubmit={() => handleSubmit()}>
                    <div>
                        <label htmlFor="name">Name: </label>
                        <input name="name" value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div>
                        <label htmlFor="password">Password: </label>
                        <input name="password" onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    <div>
                        <label htmlFor="photo">Photo: </label>
                        <input name="photo" value={photo} onChange={(e) => setPhoto(e.target.value)} />
                    </div>
                    <div>
                        <button type="submit">Submit Changes</button>
                    </div>
                </form>
            </div>
        </div>
    )
};

export default EditUser;