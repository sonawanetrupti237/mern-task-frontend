import FeatureCard from "../components/FeatureCard";
function Home() {
  return (
    <div className="container">
      <div className="hero">
        <h1>Welcome to My React Website</h1>
        <p>A mini frontend built with React, Vite and React Router.</p>
      </div>
      <div className="cards">
        <FeatureCard title="Components" text="The page is built from small reusable parts." />
        <FeatureCard title="Routing" text="Home, About and Contact pages open without reload." />
        <FeatureCard title="Forms" text="The Contact page has a working form with validation." />
      </div>
    </div>
  );
}
export default Home;