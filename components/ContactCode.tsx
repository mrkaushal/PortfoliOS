import { socials } from '../data';

// Renders the social links as a syntax-highlighted CSS rule with a line-number gutter.
const ContactCode = () => {
  const lines = [
    <span key="c" className="italic text-syn-comment">{'/* find me around the web */'}</span>,
    <span key="o">
      <span className="text-syn-tag">.socials</span> <span className="text-syn-punct">{'{'}</span>
    </span>,
    ...socials.map((item) => (
      <span key={item.social}>
        {'  '}
        <span className="text-syn-prop">{item.social}</span>
        <span className="text-syn-punct">: </span>
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-syn-string hover:underline"
        >
          {item.link}
        </a>
        <span className="text-syn-punct">;</span>
      </span>
    )),
    <span key="x" className="text-syn-punct">{'}'}</span>,
  ];

  return (
    <div className="overflow-x-auto rounded-md border border-line bg-editor font-mono text-sm leading-7 md:text-[15px]">
      <table className="border-collapse">
        <tbody>
          {lines.map((line, i) => (
            <tr key={line.key}>
              <td className="select-none pl-4 pr-6 text-right align-top text-muted opacity-60">{i + 1}</td>
              <td className="whitespace-pre pr-4">{line}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ContactCode;
