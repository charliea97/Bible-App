import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { editSingleUser } from "./userSlice";
import { Link } from "react-router";
import "./edit-profile.css";

const EditUser = () => {
    const dispatch = useDispatch();
    const user = useSelector(state => state.auth.me);
    const [name, setName] = useState(user.name);
    const [password, setPassword] = useState(user.password);
    const [photo, setPhoto] = useState(user.photo);

    const handleSubmit = (e) => {
        e.preventDefault();

        dispatch(
            editSingleUser({
                id: user.id,
                name: name,
                password: password,
                photo: photo
            })
        );
    };

    return (
        <div className="edit-user-container">
            <div className="home-link">
                <Link to="/home">Home</Link>
            </div>
            <h1 className="form-header">Edit Your Profile</h1>
            <div className="edit-user-form">
                <form onSubmit={handleSubmit} className="edit-user-form">
                    <div>
                        <label htmlFor="name" className="label">Name: </label>
                        <input className="input" name="name" value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div>
                        <label htmlFor="password" className="label">Password: </label>
                        <input className="input" name="password" onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    <div>
                        <label htmlFor="photo" className="label">Photo: </label>
                        <input className="input" name="photo" value={photo} onChange={(e) => setPhoto(e.target.value)} />
                    </div>
                    <div className="button-container">
                        <button className="submit-button" type="submit">Submit Changes</button>
                    </div>
                </form>
            </div>
        </div>
    )
};

export default EditUser;