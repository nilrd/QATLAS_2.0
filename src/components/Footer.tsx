export default function Footer() {
  return (
    <footer className="mt-auto py-6 text-center text-sm text-muted border-t border-gray-200 dark:border-gray-700">
      <p>
        QAtlas - Idealizado e Desenvolvido por{' '}
        <a
          href="https://www.linkedin.com/in/larissa-rocha-10673027b/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary dark:text-primary-dark hover:underline"
        >
          Larissa
        </a>
        {' e '}
        <a
          href="https://www.linkedin.com/in/nilsondasilvabrites/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary dark:text-primary-dark hover:underline"
        >
          Nilson
        </a>
        {' '}
        para facilitar a vida do QA — Made with ❤️ | Open Source
      </p>
    </footer>
  );
}
