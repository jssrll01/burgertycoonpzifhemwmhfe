export default function PageHead({ icon: Icon, title, sub, right }) {
  return (
    <div className="hdr">
      {Icon && <span className="ico"><Icon size={20} /></span>}
      <div className="grow">
        <h1>{title}</h1>
        {sub && <div className="sub">{sub}</div>}
      </div>
      {right}
    </div>
  );
}
