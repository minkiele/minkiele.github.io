'use client';

import {
  ChangeEventHandler,
  Children,
  MouseEventHandler,
  useCallback,
  useMemo,
  useState,
} from 'react';
import {
  countAnagrams,
  getCountAnagramFactors,
  panagrammator,
} from 'anagrammator';
import { UberMath } from '../../lib/ubermath';
export { default as ReadmeMd } from './README.md';
import {
  getPagesRange,
  normalizeInput,
  PAGINATION_SIZE,
  usePagination,
} from './Anagrammator.utils';
import classNames from 'classnames';
import debounce from 'lodash.debounce';
import Emoji from '../App/components/Emoji/Emoji';
import styles from './Anagrammator.module.scss';

/**
 * Create anagrams that go beyond your imagination
 * @returns JSX.Element
 */
function Anagrammator() {
  const [{ input, value }, setState] = useState<{
    input: string;
    value: string;
  }>({ input: '', value: '' });

  const total = input.length > 0 ? UberMath.factorial(input.length) : 0;
  const size = input.length > 0 ? countAnagrams(input) : 0;
  const skipped = total - size;
  const formula = getCountAnagramFactors(input);

  const {
    page,
    setPage,
    offset,
    total: totalPages,
  } = usePagination(size, PAGINATION_SIZE);

  const handleSetPageFactory =
    (newPage: number): MouseEventHandler =>
    () => {
      setPage(newPage);
    };

  const anagramms = useMemo(
    () => panagrammator(input, offset, PAGINATION_SIZE),
    [input, offset]
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const setInput = useCallback(
    debounce(
      (input: string) => setState((current) => ({ ...current, input })),
      1000
    ),
    []
  );

  const handleChangeValue: ChangeEventHandler<HTMLInputElement> = useCallback(
    (evt) => {
      const value = normalizeInput(evt.target.value);
      setState((current) => ({ ...current, value }));
      setInput(value);
    },
    [setInput]
  );

  const pages = useMemo(
    () => getPagesRange(10, totalPages, page),
    [page, totalPages]
  );

  return (
    <>
      <fieldset>
        <legend>Generator controls</legend>
        <label htmlFor="input">Type in a word:</label>{' '}
        <input
          id="input"
          value={value}
          type="text"
          onChange={handleChangeValue}
        />{' '}
      </fieldset>
      {total > 0 && (
        <>
          <h2>Facts</h2>
          <dl>
            <dt>Found Anagrams:</dt>
            <dd>{size}</dd>
          </dl>
          <dl>
            <dt>Total Combinations:</dt>
            <dd>{total}</dd>
          </dl>
          <dl>
            <dt>Skipped Combinations:</dt>
            <dd>{skipped}</dd>
          </dl>
          {formula != null && (
            <dl>
              <dt>Formula:</dt>
              <dd>
                {formula.numerator} / ({formula.denominator.join(' * ')})
              </dd>
            </dl>
          )}
          {anagramms.length === 0 && size > 0 && <p>Loading...</p>}
          {anagramms.length > 0 && (
            <>
              <h2>The anagrams</h2>
              <ol start={offset + 1}>
                {Children.toArray(
                  anagramms.map((anagramm) => (
                    <li key={anagramm}>{anagramm}</li>
                  ))
                )}
              </ol>
              {totalPages > 1 && (
                <nav>
                  <ul className={styles.pagination_list}>
                    <li>
                      <button
                        onClick={handleSetPageFactory(1)}
                        aria-label="Torna alla prima pagina"
                        disabled={page === 1}
                      >
                        <Emoji>⏪</Emoji>
                      </button>
                    </li>
                    <li>
                      <button
                        onClick={handleSetPageFactory(page - 1)}
                        aria-label="Vai alla pagina precedente"
                        disabled={page === 1}
                      >
                        <Emoji>◀</Emoji>
                      </button>
                    </li>
                    {pages.map((cp) => (
                      <li key={`anagrams-pagination-${cp}`}>
                        <button
                          onClick={handleSetPageFactory(cp)}
                          className={classNames({
                            [styles.pagination_activeItem]: cp === page,
                          })}
                          aria-label={`Vai alla pagina ${cp}`}
                          disabled={cp === page}
                        >
                          {cp}
                        </button>
                      </li>
                    ))}
                    <li>
                      <button
                        onClick={handleSetPageFactory(page + 1)}
                        aria-label="Vai alla pagina successiva"
                        disabled={page === totalPages}
                      >
                        <Emoji>▶</Emoji>
                      </button>
                    </li>
                    <li>
                      <button
                        onClick={handleSetPageFactory(totalPages)}
                        aria-label="Vai all'ultima pagina"
                        disabled={page === totalPages}
                      >
                        <Emoji>⏩</Emoji>
                      </button>
                    </li>
                  </ul>
                </nav>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}

export default Anagrammator;
