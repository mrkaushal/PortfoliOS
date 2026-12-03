// Not linked from the UI yet; kept as a placeholder page.
const BookmarksPage = () => {
  return (
    <div className="flex h-full items-center justify-center">
      <h1 className="font-display text-3xl text-heading">Bookmarks coming soon</h1>
    </div>
  );
};

export async function getStaticProps() {
  return {
    props: { seo: { noindex: true } },
  };
}

export default BookmarksPage;
