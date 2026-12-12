import { Fragment } from 'react';
import { Link } from 'react-router-dom';

export function Breadcrumb({ items = [] }) {
  if (!items.length) return null;

  return (
    <nav className="breadcrumb-wrap" aria-label="Breadcrumb">
      <div className="container">
        <ol className="breadcrumb-list">
          {items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            return (
              <Fragment key={`${item.label}-${idx}`}>
                {idx > 0 && <li className="breadcrumb-separator">/</li>}
                <li
                  className={`breadcrumb-item ${isLast ? 'breadcrumb-active' : ''}`}
                  style={
                    isLast
                      ? {
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          maxWidth: '250px'
                        }
                      : undefined
                  }
                >
                  {isLast || !item.to ? item.label : <Link to={item.to}>{item.label}</Link>}
                </li>
              </Fragment>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
