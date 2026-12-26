export default function ContactLinks() {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-1">
      <a href="mailto:symejd@gmail.com" className="link">Email</a>
      <a href="https://github.com/dizzyfrogs" target="_blank" rel="noopener noreferrer" className="link">
        GitHub
      </a>
      <a
        href="https://www.linkedin.com/in/suleiman-mejd/"
        target="_blank"
        rel="noopener noreferrer"
        className="link"
      >
        LinkedIn
      </a>
    </div>
  );
}
