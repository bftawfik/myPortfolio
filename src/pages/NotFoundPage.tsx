import { Link, useLocation } from "react-router";

export const NotFoundPage = () => {
  const { pathname } = useLocation();

  return (
    <section className="hero-atmosphere">
      <div className="container section-pad-lg">
        <div className="stack-lg">
          <p className="eyebrow text-red">404 · Route Not Found</p>
          <h1 className="page-title">
            Nothing at <span className="text-sky">{pathname}</span>
          </h1>
          <p className="body-muted">
            The page you&rsquo;re looking for doesn&rsquo;t exist. Head back to
            the portfolio home or explore selected case studies.
          </p>
          <div className="actions-row">
            <Link to="/" className="btn btn-primary">
              Back to Home
            </Link>
            <Link to="/work" className="btn btn-secondary">
              Explore Work
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
