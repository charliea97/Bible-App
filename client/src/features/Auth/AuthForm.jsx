import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { authenticate } from "../../app/store";
import { Link } from "react-router";

const AuthForm = ( { name }) => {
    const { error } = useSelector(state => state.auth);
    const dispatch = useDispatch();

    const handleSubmit = (e) => {
        e.preventDefault();
        const formName = e.target.name;
        const name = e.target.name.value;
        const password = e.target.password.value;
        dispatch(authenticate({ name, password, method: formName }));
    };

    return (
        <div className="auth-container">
            <div><Link to={"/home"}>Home</Link></div>
            <form onSubmit={handleSubmit} name={name}>
                <h1>Log In</h1>
                <div className="form-components">
                    <label htmlFor="name">Name: </label>
                    <input name="name" type="text" />
                </div>
                <div className="form-components">
                    <label htmlFor="password">Password: </label>
                    <input name="password" type="password" />
                </div>
                <div className="submit-button">
                    <button type="submit">Login</button>
                </div>
                {error && <div>{error}</div>}
            </form>
        </div>
    )
};

export default AuthForm;