import { useLayoutEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowDownToLine, ChevronDown, Copy, Focus, Image, Layers,
  MoveHorizontal, MoveVertical, Play, RotateCcw, Ruler, Upload, X, ZoomIn,
} from 'lucide-react';
import '@fontsource-variable/dm-sans';
import '@fontsource/instrument-serif/latin-400.css';
import { mountEditor } from './editor.js';
import './studio.css';

const acceptedImages = 'image/jpeg,image/png,image/webp';
const ratings = Array.from({ length: 6 }, (_, index) => ({
  value: String(index),
  label: index === 1 ? '1 nõel' : `${index} nõela`,
}));
const exports = [
  ['Combined', 'Muster ja luubimull', '-tikkimismuster-tikimari-autorimuster_muster', 'download', Layers],
  ['Colored', 'Komplekt', '-tikkimiskomplekt-tikimari-autorimuster_komplekt', 'downloadColored', Image],
  ['ColoredLogo', 'Kuup (ainult logo)', '-tikitud-muster-tikimari-autorimuster_ruut', 'downloadColoredLogo', Focus],
  ['Video', 'Videojuhend', '-tikkimise-videojuhend-tikimari-autorimuster_video', 'downloadVideo', Play],
];

function UploadField({ kind, children }) {
  return (
    <label className="upload">
      <input id={`${kind}File`} type="file" accept={acceptedImages} aria-label={children} />
      <Upload size={18} aria-hidden="true" />
      <strong id={`${kind}Label`}>{children}</strong>
      <small>Vali või lohista siia</small>
    </label>
  );
}

function ZoomField({ id, children }) {
  return (
    <div className="zoom">
      <label htmlFor={id}><ZoomIn size={15} aria-hidden="true" /> {children}</label>
      <output id={`${id}Value`} htmlFor={id}>100%</output>
      <input id={id} type="range" min="50" max="200" step="1" defaultValue="100" />
    </div>
  );
}

function VisualPicker({ id, legend, options, value, onChange, className = '', render }) {
  return (
    <fieldset className={`picker ${className}`}>
      <legend>{legend}</legend>
      <div className="choices">
        {options.map(option => (
          <label className={`choice choice-${option.value}`} key={option.value}>
            <input type="radio" name={`${id}Picker`} value={option.value}
              checked={value === option.value} aria-label={option.label}
              onChange={() => onChange(id, option.value)} />
            {render(option)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function OutputRow({ entry }) {
  const [type, label, suffix, downloadId, Icon] = entry;
  return (
    <div className="download-row">
      <Icon className="export-icon" size={18} aria-hidden="true" />
      <div className="file-name">
        <input id={`name${type}`} type="hidden" disabled />
        <label htmlFor={`suffix${type}`}>{label}</label>
        <input id={`suffix${type}`} type="text" defaultValue={suffix} aria-label={`${label} · failinime lõpp`} />
        <small id={`name${type}Preview`} />
      </div>
      <div className="export-actions">
        <button id={`copy${type}`} type="button" className="copy" disabled aria-label={`Kopeeri pilt · ${label}`}>Kopeeri</button>
        <button id={downloadId} type="button" className="download-one" disabled aria-label={`Laadi alla · ${label}`} title={`Laadi alla · ${label}`}>
          <ArrowDownToLine size={17} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function Studio() {
  const [choices, setChoices] = useState({ bubbleShape: 'circle', difficulty: '1' });
  useLayoutEffect(() => {
    mountEditor();
    setChoices(Object.fromEntries(['bubbleShape', 'difficulty'].map(id => [id, document.getElementById(id).value])));
  }, []);

  function changeChoice(id, value) {
    const select = document.getElementById(id);
    select.value = value;
    select.dispatchEvent(new Event('change'));
    setChoices(previous => ({ ...previous, [id]: value }));
  }

  return (
    <>
      <header className="masthead">
        <div className="identity">
          <img src="./company-logo.png" alt="TikiMari" />
          <h1>Pildistuudio</h1>
        </div>
      </header>

      <main className="workbench">
        <aside className="inspector" aria-label="Pildi seaded">
          <section className="inspector-section">
            <div className="section-title"><h2>Pildid</h2><small>JPG, PNG, WEBP</small></div>
            <div className="source-grid">
              <UploadField kind="main">Vali muster</UploadField>
              <UploadField kind="detail">Vali komplekti pilt</UploadField>
              <ZoomField id="zoomMain">Mustri suum</ZoomField>
              <ZoomField id="zoomDetail">Komplekti suum</ZoomField>
            </div>
            <details className="minor-details">
              <summary>Komplekti nihe <ChevronDown size={15} aria-hidden="true" /></summary>
              <div className="offset-grid">
                <label><MoveHorizontal size={16} aria-hidden="true" /> Vasakule / paremale
                  <input id="detailX" type="number" min="-1000" max="1000" defaultValue="0" aria-label="Komplekti külgnihe pikslites" />
                </label>
                <label><MoveVertical size={16} aria-hidden="true" /> Üles / alla
                  <input id="detailY" type="number" min="-1000" max="1000" defaultValue="0" aria-label="Komplekti püstnihe pikslites" />
                </label>
              </div>
            </details>
            <button type="button" id="removeDetail" className="remove" style={{ display: 'none' }}>Eemalda komplekti pilt</button>
          </section>

          <section className="inspector-section finishing">
            <div className="section-title"><h2>Viimistlus</h2></div>
            <VisualPicker id="bubbleShape" legend="Luubimulli kuju" value={choices.bubbleShape}
              onChange={changeChoice} className="shapes"
              options={[{ value: 'circle', label: 'Ümmargune' }, { value: 'oval', label: 'Ovaalne' }]}
              render={option => <><span className={`bubble ${option.value}`} aria-hidden="true" /><span>{option.label}</span></>} />
            <VisualPicker id="difficulty" legend="Raskusaste" value={choices.difficulty}
              onChange={changeChoice} className="ratings"
              options={[...ratings, { value: 'none', label: 'Ära näita nõelu' }]}
              render={option => option.value === 'none'
                ? <><X size={15} aria-hidden="true" /><span>{option.label}</span></>
                : <img src={`./rating-${option.value}.svg`} alt="" draggable="false" />} />

            <div className="measurement">
              <div className="field-name"><Ruler size={16} aria-hidden="true" /> Mustri mõõdud</div>
              <div className="dimension-inputs">
                <input id="dimensionWidth" type="text" aria-label="Mustri laius" placeholder="Laius" />
                <span aria-hidden="true">×</span>
                <input id="dimensionHeight" type="text" aria-label="Mustri kõrgus" placeholder="Kõrgus" />
                <span>cm</span>
              </div>
              <p className="hint">Tühje mõõte pildile ei lisata.</p>
            </div>

            <input id="dimensions" type="hidden" />
            <input id="videoTitle" type="hidden" />
            <input id="logo" type="checkbox" defaultChecked hidden />
            <input id="videoHeader" type="checkbox" hidden />
            <input id="playIcon" type="checkbox" hidden />
            <select id="bubbleShape" defaultValue="circle" hidden><option value="circle">Ümmargune</option><option value="oval">Ovaalne</option></select>
            <select id="difficulty" defaultValue="1" hidden>
              {ratings.map(rating => <option key={rating.value} value={rating.value}>{rating.label}</option>)}
              <option value="none">Ära näita</option>
            </select>
            <select id="backgroundColor" hidden><option value="white">Valge</option></select>
            <select id="position" hidden><option value="tr">Üleval paremal</option></select>
            <select id="colorMode" hidden><option value="auto">Automaatne</option></select>
            <input id="customColor" type="color" defaultValue="#1a6640" hidden />
          </section>

          <section className="inspector-section" id="adjustments">
            <h2>Paigutuse peenhäälestus</h2>
            <div id="adjustControls" />
            <button type="button" id="resetAdjust" className="secondary"><RotateCcw size={15} aria-hidden="true" /> Lähtesta paigutus</button>
          </section>
        </aside>

        <div className="workspace">
          <section className="preview" aria-label="Eelvaade">
            <div className="preview-head"><h2>Eelvaade</h2><span>1000 × 1000 px <b>·</b> JPG</span></div>
            <nav className="tabs" aria-label="Eelvaate liik">
              <button id="showCombined" type="button" className="active"><Layers size={17} aria-hidden="true" /> Muster ja luubimull</button>
              <button id="showColored" type="button"><Image size={17} aria-hidden="true" /> Komplekt</button>
              <button id="showVideo" type="button"><Play size={16} aria-hidden="true" /> Videojuhend</button>
            </nav>
            <div className="stage-frame">
              <div className="stage">
                <div id="empty" className="empty">
                  <div className="empty-art" aria-hidden="true"><Image size={35} strokeWidth={1.35} /><span /></div>
                  <strong>Sinu pilt ilmub siia</strong>
                  <p>Alustamiseks lisa muster või komplekti pilt.</p>
                </div>
                <canvas id="canvas" width="1000" height="1000" aria-label="Eelvaade. Vali ja lohista elemente." />
                <div id="imageBoundary" className="image-boundary" aria-hidden="true" />
                <div id="selectionOutline" className="selection-outline" aria-hidden="true" />
                <button id="resizeHandle" type="button" className="resize-handle" aria-label="Muuda valitud pildi suurust" title="Lohista suuruse muutmiseks">↘</button>
              </div>
            </div>
            <p className="preview-help"><Focus size={16} aria-hidden="true" /> Nihuta elemente lohistades. Pildi suurust saad muuta nurga käepidemest.</p>
            <div id="error" className="error" role="alert" />
          </section>

          <section className="downloads" aria-labelledby="downloads-title">
            <div className="section-title">
              <h2 id="downloads-title">Salvesta pildid</h2>
              <button id="downloadAll" type="button" disabled><ArrowDownToLine size={16} aria-hidden="true" /> Laadi kõik neli alla</button>
            </div>
            <label className="prefix" htmlFor="namePrefix">Ühine failinime algus
              <input id="namePrefix" type="text" placeholder="Sisesta ühine failinimi" />
            </label>
            {exports.map(entry => <OutputRow entry={entry} key={entry[0]} />)}
            <p className="hint">Pildid ja seaded salvestatakse selles seadmes.</p>
          </section>
        </div>
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<Studio />);

