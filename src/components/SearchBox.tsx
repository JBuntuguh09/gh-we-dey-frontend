export function SearchBox({ defaultValue = "" }: { defaultValue?: string }) {
  return (
    <form action="/words" role="search" className="flex gap-2">
      <label htmlFor="q" className="sr-only">
        Search words
      </label>
      <input
        id="q"
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="Search a word or meaning…"
        className="input py-3 text-base"
      />
      <button className="btn-primary px-5">Search</button>
    </form>
  );
}
