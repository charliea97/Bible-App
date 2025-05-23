import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { authenticate } from "../../app/store";
import { Link, useNavigate } from "react-router";

const AuthForm = ( { name, displayName }) => {
    const { error } = useSelector(state => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();
        const formName = e.target.name;
        const username = e.target.username.value;
        const password = e.target.password.value;
        dispatch(authenticate({ name: username, password, method: formName }));
        navigate("/home");
    };

    return (
        <div className="auth-container">
            <div><Link to={"/home"}>Home</Link></div>
            <form onSubmit={handleSubmit} name={name}>
                <h1>{displayName}</h1>
                <div className="form-components">
                    <label htmlFor="username">Name: </label>
                    <input name="username" type="text" />
                </div>
                <div className="form-components">
                    <label htmlFor="password">Password: </label>
                    <input name="password" type="password" />
                </div>
                <div className="submit-button">
                    <button type="submit">{displayName}</button>
                </div>
                {error && <div>{error}</div>}
            </form>
        </div>
    )
};

export default AuthForm;