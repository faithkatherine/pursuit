import React, { useState } from "react";
import styles from "./AuthPage.module.css";

interface AuthPageProps {
  mode: "signin" | "signup";
}

export const AuthPage: React.FC<AuthPageProps> = ({ mode }) => {
  const [showPassword, setShowPassword] = useState(false);
  const isSignUp = mode === "signup";

  return (
    <main className={styles.page}>
      <section className={styles.shell} aria-labelledby="auth-title">
        <div className={styles.heroPanel}>
          <p className={styles.wordmark}>Pursuit</p>
          <div>
            <h1 className={styles.heroTitle}>
              The city, <em>edited</em> for your week.
            </h1>
            <p className={styles.heroCopy}>
              Sign in to pick up saved plans, tickets, and the cultural guide
              shaped around your taste.
            </p>
          </div>
        </div>
        <div className={styles.formPanel}>
          <form
            className={styles.form}
            onSubmit={(event) => {
              event.preventDefault();
            }}
          >
            <p className={styles.formWordmark}>Pursuit</p>
            <h2 className={styles.title} id="auth-title">
              {isSignUp ? "Create your account" : "Welcome back"}
            </h2>
            {isSignUp && (
              <label className={styles.field}>
                <span className={styles.label}>Name</span>
                <input className={styles.input} type="text" autoComplete="name" />
              </label>
            )}
            <label className={styles.field}>
              <span className={styles.label}>Email Address</span>
              <input className={styles.input} type="email" autoComplete="email" />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Password</span>
              <input
                className={styles.input}
                type={showPassword ? "text" : "password"}
                autoComplete={isSignUp ? "new-password" : "current-password"}
              />
              <button
                className={styles.passwordToggle}
                type="button"
                onClick={() => setShowPassword((current) => !current)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </label>
            {isSignUp ? (
              <label className={styles.field}>
                <span className={styles.label}>Confirm Password</span>
                <input className={styles.input} type="password" autoComplete="new-password" />
              </label>
            ) : (
              <button className={styles.linkButton} type="button">
                Forgot Password?
              </button>
            )}
            <button className={styles.primaryButton} type="submit">
              {isSignUp ? "Sign Up" : "Sign In"}
            </button>
            <div className={styles.divider}>or</div>
            <button className={styles.googleButton} type="button">
              Continue with Google
            </button>
            <p className={styles.switchText}>
              {isSignUp ? "Already have an account? " : "Don’t have an account? "}
              <a href={isSignUp ? "/auth/signin" : "/auth/signup"}>
                {isSignUp ? "Sign In" : "Sign Up"}
              </a>
            </p>
          </form>
        </div>
      </section>
    </main>
  );
};
