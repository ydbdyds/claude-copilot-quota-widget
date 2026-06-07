// quota.widget for Übersicht — official Claude plan usage + GitHub Copilot quota.
//
// Claude data  : https://api.anthropic.com/api/oauth/usage  (client "Plan usage" popover)
// Copilot data : https://api.github.com/copilot_internal/user (editor quota UI)
// Setup: see README.md in this folder.

export const command = "bash './quota.widget/quota.sh'";

export const refreshFrequency = 60000; // 1 min

// Brand marks (simple-icons, viewBox 0 0 24 24)
const CLAUDE_PATH = "m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z";
const COPILOT_PATH = "M23.922 16.997C23.061 18.492 18.063 22.02 12 22.02 5.937 22.02.939 18.492.078 16.997A.641.641 0 0 1 0 16.741v-2.869a.883.883 0 0 1 .053-.22c.372-.935 1.347-2.292 2.605-2.656.167-.429.414-1.055.644-1.517a10.098 10.098 0 0 1-.052-1.086c0-1.331.282-2.499 1.132-3.368.397-.406.89-.717 1.474-.952C7.255 2.937 9.248 1.98 11.978 1.98c2.731 0 4.767.957 6.166 2.093.584.235 1.077.546 1.474.952.85.869 1.132 2.037 1.132 3.368 0 .368-.014.733-.052 1.086.23.462.477 1.088.644 1.517 1.258.364 2.233 1.721 2.605 2.656a.841.841 0 0 1 .053.22v2.869a.641.641 0 0 1-.078.256Zm-11.75-5.992h-.344a4.359 4.359 0 0 1-.355.508c-.77.947-1.918 1.492-3.508 1.492-1.725 0-2.989-.359-3.782-1.259a2.137 2.137 0 0 1-.085-.104L4 11.746v6.585c1.435.779 4.514 2.179 8 2.179 3.486 0 6.565-1.4 8-2.179v-6.585l-.098-.104s-.033.045-.085.104c-.793.9-2.057 1.259-3.782 1.259-1.59 0-2.738-.545-3.508-1.492a4.359 4.359 0 0 1-.355-.508Zm2.328 3.25c.549 0 1 .451 1 1v2c0 .549-.451 1-1 1-.549 0-1-.451-1-1v-2c0-.549.451-1 1-1Zm-5 0c.549 0 1 .451 1 1v2c0 .549-.451 1-1 1-.549 0-1-.451-1-1v-2c0-.549.451-1 1-1Zm3.313-6.185c.136 1.057.403 1.913.878 2.497.442.544 1.134.938 2.344.938 1.573 0 2.292-.337 2.657-.751.384-.435.558-1.15.558-2.361 0-1.14-.243-1.847-.705-2.319-.477-.488-1.319-.862-2.824-1.025-1.487-.161-2.192.138-2.533.529-.269.307-.437.808-.438 1.578v.021c0 .265.021.562.063.893Zm-1.626 0c.042-.331.063-.628.063-.894v-.02c-.001-.77-.169-1.271-.438-1.578-.341-.391-1.046-.69-2.533-.529-1.505.163-2.347.537-2.824 1.025-.462.472-.705 1.179-.705 2.319 0 1.211.175 1.926.558 2.361.365.414 1.084.751 2.657.751 1.21 0 1.902-.394 2.344-.938.475-.584.742-1.44.878-2.497Z";

const COPILOT_NAMES = {
  premium_interactions: "Premium requests",
  chat: "Chat",
  completions: "Completions",
};

export const className = `
  top: 0; left: 0; right: auto; bottom: auto;
  width: 100%; height: 100%;
  background: none; pointer-events: none;
  font-family: -apple-system, "SF Pro Display", sans-serif;

  .card {
    position: absolute;
    width: 268px;
    color: #f5f5f7;
    background: rgba(24, 24, 27, 0.72);
    backdrop-filter: blur(28px) saturate(140%);
    -webkit-backdrop-filter: blur(28px) saturate(140%);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 18px;
    padding: 16px 17px;
    box-shadow: 0 10px 34px rgba(0,0,0,0.46), inset 0 1px 0 rgba(255,255,255,0.05);
    font-size: 12px;
    -webkit-font-smoothing: antialiased;
    pointer-events: auto;
    cursor: grab;
    user-select: none;
  }
  .card:active { cursor: grabbing; }

  .prov { margin-bottom: 14px; }
  .prov:last-child { margin-bottom: 0; }

  .phead { display: flex; align-items: center; gap: 8px; margin-bottom: 11px; }
  .badge {
    width: 23px; height: 23px; border-radius: 7px;
    display: flex; align-items: center; justify-content: center; flex: none;
  }
  .badge svg { width: 14px; height: 14px; display: block; }
  .pname { font-weight: 600; font-size: 12.5px; letter-spacing: .01em; }
  .ptag {
    margin-left: auto; font-size: 9px; font-weight: 600; letter-spacing: .06em;
    text-transform: uppercase; padding: 2.5px 7px; border-radius: 6px;
    background: rgba(255,255,255,0.07); color: rgba(255,255,255,0.62);
  }

  .metric { margin-bottom: 11px; }
  .metric:last-child { margin-bottom: 0; }
  .mtop { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 5px; }
  .mname { font-size: 11.5px; font-weight: 500; color: rgba(255,255,255,0.82); }
  .mval { font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums; }
  .mval .den { font-weight: 500; color: rgba(255,255,255,0.42); }

  .track {
    height: 5px; border-radius: 3px; overflow: hidden;
    background: rgba(255,255,255,0.09);
  }
  .fill {
    height: 100%; border-radius: 3px; transition: width .5s ease;
    background: linear-gradient(90deg, #6e8bff, #a273ff);
    box-shadow: 0 0 8px rgba(126,139,255,0.45);
  }
  .fill.warn { background: linear-gradient(90deg, #ffc24d, #ff8a3d); box-shadow: 0 0 8px rgba(255,150,60,0.45); }
  .fill.crit { background: linear-gradient(90deg, #ff6171, #ff2e63); box-shadow: 0 0 8px rgba(255,70,99,0.5); }
  .fill.claude { background: linear-gradient(90deg, #d97757, #f0a987); box-shadow: 0 0 8px rgba(217,119,87,0.45); }

  .msub { margin-top: 4px; font-size: 9.5px; color: rgba(255,255,255,0.40); font-variant-numeric: tabular-nums; }

  .spend {
    margin-top: 8px; display: flex; align-items: baseline; gap: 6px;
    font-size: 10px; color: rgba(255,255,255,0.50); font-variant-numeric: tabular-nums;
  }
  .spend .sk { color: rgba(255,255,255,0.38); }
  .spend .sv { color: rgba(255,255,255,0.66); font-weight: 500; }

  .flags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 9px; }
  .flag {
    font-size: 9.5px; color: rgba(255,255,255,0.55);
    background: rgba(255,255,255,0.05); border-radius: 6px; padding: 3px 8px;
    display: flex; align-items: center; gap: 4px;
  }
  .flag .inf { font-size: 12px; line-height: 1; color: rgba(255,255,255,0.75); }

  .divider { height: 1px; background: rgba(255,255,255,0.07); margin: 13px 0; }
  .err { color: #ff9090; font-size: 10.5px; padding: 2px 0; }

  /* both mascots perch on the top edge, facing each other, and periodically brawl */
  .mascot {
    position: absolute; top: -23px; right: 14px;
    image-rendering: pixelated;
    filter: drop-shadow(0 2px 3px rgba(0,0,0,0.45));
    pointer-events: none;
    animation: claudeFight 5.5s ease-in-out infinite;
  }
  .mascot.octo {
    image-rendering: auto;
    width: 30px; height: 30px;
    top: -19px; right: 62px; bottom: auto;
    animation: octoFight 5.5s ease-in-out infinite;
  }
  .mascot.octo svg { width: 100%; height: 100%; display: block; }
  /* Claude (right) lunges left at the octocat; octocat (left) lunges right.
     Rest gap ~12px, lunge ~9px each → tips meet with only a slight overlap. */
  @keyframes claudeFight {
    0%, 58%, 100% { transform: translate(0, 0); }
    26%           { transform: translate(0, -3px); }    /* idle bob */
    69%           { transform: translate(-9px, 0); }    /* lunge */
    73%           { transform: translate(-8px, -2px); } /* clash shake */
    77%           { transform: translate(-9px, 1px); }
    86%           { transform: translate(4px, 0); }     /* recoil */
  }
  @keyframes octoFight {
    0%, 58%, 100% { transform: translate(0, 0); }
    26%           { transform: translate(0, -2px); }
    69%           { transform: translate(9px, 0); }
    73%           { transform: translate(8px, 2px); }
    77%           { transform: translate(9px, -1px); }
    86%           { transform: translate(-4px, 0); }
  }
`;

const Icon = ({ path }) => (
  <svg viewBox="0 0 24 24" fill="currentColor"><path d={path} /></svg>
);

// Pixel-art mascots. Each char = 1 pixel.
// Claude — the little guy with a sword:  # body · o eye · = hilt · | blade
const CLAUDE_SPRITE = [
  "....#...#....",
  "...#######...",
  "...#o###o#...",
  "...#######...",
  "..=#######...",
  ".|.#######...",
  "|..#######...",
  "...#######...",
  "...##...##...",
];
const CLAUDE_COLORS = { "#": "#c4623f", o: "#1b1b1b", "=": "#7a7a7a", "|": "#d4d4d4" };

// Copilot — GitHub's official Octocat (Mona), vector. Puddle removed.
const OCTO_SVG = `<svg viewBox="-1.65 0 259.3 259.3" xmlns="http://www.w3.org/2000/svg"><path fill="#9EDCF2" d="M46.9,125.9l-2.1,7.2c0,0-0.5,2.6,1.9,3.1c2.6-0.1,2.4-2.5,2.2-3.2L46.9,125.9L46.9,125.9z M46.9,125.9" /><path fill="#010101" d="M255.8,95.6l0.2-0.9c-21.1-4.2-42.7-4.3-55.8-3.7c2.1-7.7,2.8-16.7,2.8-26.6c0-14.3-5.4-25.7-14-34.3c1.5-4.9,3.5-15.8-2-29.7c0,0-9.8-3.1-32.1,11.8c-8.7-2.2-18-3.3-27.3-3.3c-10.2,0-20.5,1.3-30.2,3.9C74.4-2.9,64.3,0.3,64.3,0.3c-6.6,16.5-2.5,28.8-1.3,31.8c-7.8,8.4-12.5,19.1-12.5,32.2c0,9.9,1.1,18.8,3.9,26.5c-13.2-0.5-34-0.3-54.4,3.8l0.2,0.9c20.4-4.1,41.4-4.2,54.5-3.7c0.6,1.6,1.3,3.2,2,4.7c-13,0.4-35.1,2.1-56.3,8.1l0.3,0.9c21.4-6,43.7-7.6,56.6-8c7.8,14.4,23,23.8,50.2,26.7c-3.9,2.6-7.8,7-9.4,14.5c-5.3,2.5-21.9,8.7-31.9-8.5c0,0-5.6-10.2-16.3-11c0,0-10.4-0.2-0.7,6.5c0,0,6.9,3.3,11.7,15.6c0,0,6.3,21,36.4,14.2V177c0,0-0.6,7.7-7.7,10.2c0,0-4.2,2.9,0.3,4.5c0,0,19.5,1.6,19.5-14.4v-23.6c0,0-0.8-9.4,3.8-12.6v38.8c0,0-0.3,9.3-5.1,12.8c0,0-3.2,5.7,3.8,4.2c0,0,13.4-1.9,14-17.6l0.3-39.3h3.2l0.3,39.3c0.6,15.6,14,17.6,14,17.6c7,1.6,3.8-4.2,3.8-4.2c-4.8-3.5-5.1-12.8-5.1-12.8v-38.5c4.6,3.6,3.8,12.3,3.8,12.3v23.6c0,16,19.5,14.4,19.5,14.4c4.5-1.6,0.3-4.5,0.3-4.5c-7-2.6-7.7-10.2-7.7-10.2v-31c0-12.1-5.1-18.5-10.1-21.8c29-2.9,42.9-12.2,49.3-26.8c12.7,0.3,35.6,1.9,57.4,8.1l0.3-0.9c-21.7-6.1-44.4-7.7-57.3-8.1c0.6-1.5,1.1-3,1.6-4.6C212.9,91.4,234.6,91.4,255.8,95.6L255.8,95.6z M255.8,95.6" /><path fill="#F5CCB3" d="M174.6,63.7c6.2,5.7,9.9,12.5,9.9,19.8c0,34.4-25.6,35.3-57.2,35.3c-31.6,0-57.2-4.8-57.2-35.3c0-7.3,3.6-14.1,9.8-19.7c10.3-9.4,27.7-4.4,47.4-4.4C147,59.4,164.3,54.3,174.6,63.7L174.6,63.7z M174.6,63.7" /><path fill="#FFFFFF" d="M108.3,85.3c0,9.5-5.3,17.1-11.9,17.1c-6.6,0-11.9-7.7-11.9-17.1c0-9.5,5.3-17.1,11.9-17.1C103,68.1,108.3,75.8,108.3,85.3L108.3,85.3z M108.3,85.3" /><path fill="#AF5C51" d="M104.5,85.5c0,6.3-3.6,11.4-7.9,11.4c-4.4,0-7.9-5.1-7.9-11.4c0-6.3,3.6-11.4,7.9-11.4C100.9,74.1,104.5,79.2,104.5,85.5L104.5,85.5z M104.5,85.5" /><path fill="#FFFFFF" d="M172.2,85.3c0,9.5-5.3,17.1-11.9,17.1c-6.6,0-11.9-7.7-11.9-17.1c0-9.5,5.3-17.1,11.9-17.1C166.8,68.1,172.2,75.8,172.2,85.3L172.2,85.3z M172.2,85.3" /><path fill="#AF5C51" d="M168.3,85.5c0,6.3-3.6,11.4-7.9,11.4c-4.4,0-7.9-5.1-7.9-11.4c0-6.3,3.6-11.4,7.9-11.4C164.8,74.1,168.3,79.2,168.3,85.5L168.3,85.5z M168.3,85.5" /><path fill="#AF5C51" d="M130.5,100.5c0,1.6-1.3,3-3,3c-1.6,0-3-1.3-3-3s1.3-3,3-3C129.1,97.5,130.5,98.8,130.5,100.5L130.5,100.5z M130.5,100.5" /><path fill="#AF5C51" d="M120.6,108c-0.2-0.5,0.1-1,0.6-1.2c0.5-0.2,1,0.1,1.2,0.6c0.8,2.2,2.8,3.6,5.1,3.6c2.3,0,4.3-1.5,5.1-3.6c0.2-0.5,0.7-0.8,1.2-0.6c0.5,0.2,0.8,0.7,0.6,1.2c-1,2.9-3.8,4.9-6.9,4.9C124.4,112.9,121.6,110.9,120.6,108L120.6,108z M120.6,108" /><path fill="#C4E5D9" d="M54.5,121.6c0,0.8-0.9,1.4-2.1,1.4c-1.1,0-2.1-0.6-2.1-1.4c0-0.8,0.9-1.4,2.1-1.4C53.6,120.2,54.5,120.8,54.5,121.6L54.5,121.6z M54.5,121.6" /><path fill="#C4E5D9" d="M60.3,124.8c0,0.8-0.9,1.4-2.1,1.4c-1.1,0-2.1-0.6-2.1-1.4c0-0.8,0.9-1.4,2.1-1.4C59.4,123.4,60.3,124,60.3,124.8L60.3,124.8z M60.3,124.8" /><path fill="#C4E5D9" d="M63.8,129c0,0.8-0.9,1.4-2.1,1.4c-1.1,0-2.1-0.6-2.1-1.4c0-0.8,0.9-1.4,2.1-1.4C62.9,127.5,63.8,128.2,63.8,129L63.8,129z M63.8,129" /><path fill="#C4E5D9" d="M67,133.8c0,0.8-0.9,1.4-2.1,1.4c-1.1,0-2.1-0.6-2.1-1.4c0-0.8,0.9-1.4,2.1-1.4C66.1,132.3,67,133,67,133.8L67,133.8z M67,133.8" /><path fill="#C4E5D9" d="M70.5,138.2c0,0.8-0.9,1.4-2.1,1.4c-1.1,0-2.1-0.6-2.1-1.4c0-0.8,0.9-1.4,2.1-1.4C69.6,136.8,70.5,137.4,70.5,138.2L70.5,138.2z M70.5,138.2" /><path fill="#C4E5D9" d="M75.3,142.1c0,0.8-0.9,1.4-2.1,1.4c-1.1,0-2.1-0.6-2.1-1.4c0-0.8,0.9-1.4,2.1-1.4C74.4,140.6,75.3,141.3,75.3,142.1L75.3,142.1z M75.3,142.1" /><path fill="#C4E5D9" d="M82,144.6c0,0.8-0.9,1.4-2.1,1.4c-1.1,0-2.1-0.6-2.1-1.4c0-0.8,0.9-1.4,2.1-1.4C81.1,143.2,82,143.8,82,144.6L82,144.6z M82,144.6" /><path fill="#C4E5D9" d="M88.7,144.6c0,0.8-0.9,1.4-2.1,1.4c-1.1,0-2.1-0.6-2.1-1.4c0-0.8,0.9-1.4,2.1-1.4C87.8,143.2,88.7,143.8,88.7,144.6L88.7,144.6z M88.7,144.6" /><path fill="#C4E5D9" d="M95.5,143.5c0,0.8-0.9,1.4-2.1,1.4c-1.1,0-2.1-0.6-2.1-1.4c0-0.8,0.9-1.4,2.1-1.4C94.5,142.1,95.5,142.7,95.5,143.5L95.5,143.5z M95.5,143.5" /></svg>`;

const PixelMascot = ({ rows, colors, className }) => {
  const px = 3;
  const w = rows[0].length * px;
  const h = rows.length * px;
  const rects = [];
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const fill = colors[row[x]];
      if (fill) rects.push(
        <rect key={x + "," + y} x={x * px} y={y * px} width={px} height={px} fill={fill} />
      );
    }
  });
  return (
    <svg className={className} width={w} height={h} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges">
      {rects}
    </svg>
  );
};

const fmtCountdown = (iso) => {
  if (!iso) return "";
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return "now";
  const d = Math.floor(ms / 8.64e7);
  if (d >= 1) {
    const h = Math.floor((ms % 8.64e7) / 3.6e6);
    return `${d}d${h ? " " + h + "h" : ""}`;
  }
  const h = Math.floor(ms / 3.6e6);
  const m = Math.floor((ms % 3.6e6) / 6e4);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

const fmtTokens = (n) => {
  n = Number(n) || 0;
  if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(0) + "k";
  return String(Math.round(n));
};
const fmtMins = (m) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`);
const fmtAge = (epochSec) => {
  const min = Math.floor((Date.now() - epochSec * 1000) / 6e4);
  if (min < 60) return `${min}m`;
  const h = Math.floor(min / 60);
  return h < 24 ? `${h}h` : `${Math.floor(h / 24)}d`;
};

const fillClass = (p, base) =>
  "fill " + (base || (p >= 90 ? "crit" : p >= 70 ? "warn" : ""));

const Track = ({ pct, base }) => (
  <div className="track">
    <div className={fillClass(pct, base)} style={{ width: Math.min(100, Math.max(2, pct)) + "%" }} />
  </div>
);

const num = (n) => Number(n).toLocaleString("en-US");

// Claude bucket: { utilization, resets_at }
const ClaudeMetric = ({ bucket, name }) => {
  if (!bucket) return null;
  const pct = Math.min(100, Math.max(0, bucket.utilization || 0));
  return (
    <div className="metric">
      <div className="mtop">
        <span className="mname">{name}</span>
        <span className="mval">{pct.toFixed(0)}%</span>
      </div>
      <Track pct={pct} base="claude" />
      {bucket.resets_at && <div className="msub">resets {fmtCountdown(bucket.resets_at)}</div>}
    </div>
  );
};

// ---- drag-to-move + remembered position ----
const CARD_W = 268;
const POS_KEY = "quota.widget.pos";

const loadPos = () => {
  try {
    const p = JSON.parse(localStorage.getItem(POS_KEY));
    if (p && typeof p.left === "number" && typeof p.top === "number") return p;
  } catch (e) {}
  return { left: (window.innerWidth || 1440) - CARD_W - 24, top: 24 }; // default: top-right
};

const savePos = (p) => {
  try { localStorage.setItem(POS_KEY, JSON.stringify(p)); } catch (e) {}
};

const startDrag = (e) => {
  if (e.button !== 0) return;          // left button only
  e.preventDefault();
  const card = e.currentTarget;
  const rect = card.getBoundingClientRect();
  const offX = e.clientX - rect.left;
  const offY = e.clientY - rect.top;
  const onMove = (ev) => {
    let l = ev.clientX - offX;
    let t = ev.clientY - offY;
    l = Math.max(0, Math.min(l, window.innerWidth  - rect.width));
    t = Math.max(0, Math.min(t, window.innerHeight - rect.height));
    card.style.left = l + "px";
    card.style.top  = t + "px";
  };
  const onUp = () => {
    document.removeEventListener("mousemove", onMove);
    document.removeEventListener("mouseup", onUp);
    savePos({ left: parseFloat(card.style.left), top: parseFloat(card.style.top) });
  };
  document.addEventListener("mousemove", onMove);
  document.addEventListener("mouseup", onUp);
};

export const render = ({ output, error }) => {
  const ep = loadPos();
  const errCard = (msg) => (
    <div className="card" style={{ left: ep.left, top: ep.top }} onMouseDown={startDrag}>
      <div className="err">{msg}</div>
    </div>
  );
  if (error) return errCard("render error: " + String(error));
  let data = {};
  try { data = JSON.parse(output || "{}"); }
  catch { return errCard("bad JSON from quota.sh"); }

  const c = data.claude || {};
  const g = data.copilot || {};

  const quotas = g.quotas || [];
  const bars = quotas.filter((q) => !q.unlimited && !q.none);
  const flags = quotas.filter((q) => q.unlimited || q.none);
  const reset = g.reset_date ? fmtCountdown(g.reset_date) : "";

  const pos = loadPos();

  return (
    <div className="card" style={{ left: pos.left, top: pos.top }} onMouseDown={startDrag}>
      <PixelMascot rows={CLAUDE_SPRITE} colors={CLAUDE_COLORS} className="mascot" />
      <div className="mascot octo" dangerouslySetInnerHTML={{ __html: OCTO_SVG }} />
      {/* ---------- Claude ---------- */}
      <div className="prov">
        <div className="phead">
          <div className="badge" style={{ background: "rgba(217,119,87,0.16)", color: "#e08a6a" }}>
            <Icon path={CLAUDE_PATH} />
          </div>
          <span className="pname">Claude</span>
          {c.plan && <span className="ptag">{c.plan}</span>}
        </div>
        {/* Official % from claude.ai web session — matches the app exactly. */}
        {c.official ? (
          <div>
            <ClaudeMetric bucket={c.official.five_hour} name="5-hour limit" />
            <ClaudeMetric bucket={c.official.seven_day} name="Weekly · all models" />
            {c.official.seven_day_opus && <ClaudeMetric bucket={c.official.seven_day_opus} name="Opus only" />}
            {c.official.seven_day_sonnet && (c.official.seven_day_sonnet.utilization > 0) &&
              <ClaudeMetric bucket={c.official.seven_day_sonnet} name="Sonnet only" />}
            {c.official_status === "stale" && c.official_as_of
              ? <div className="msub">official · {fmtAge(c.official_as_of)} ago</div> : null}
          </div>
        ) : (
          <div className="msub">
            {c.official_status === "session_invalid"
              ? "claude.ai 登录过期 — 在 Edge 重新登录"
              : c.official_status === "no_venv"
                ? "缺 .venv/curl_cffi(见 README)"
                : "同步官方用量中…"}
          </div>
        )}
        {/* Live block cost from ccusage (local, real-time). */}
        {c.live ? (
          <div className="spend">
            <span className="sk">5h block</span>
            <span className="sv">
              ${c.live.cost.toFixed(0)}
              {c.live.tpm ? " · ~" + fmtTokens(c.live.tpm) + "/min" : ""}
              {c.live.remaining_min != null ? " · " + fmtMins(c.live.remaining_min) + " left" : ""}
            </span>
          </div>
        ) : null}
      </div>

      <div className="divider" />

      {/* ---------- Copilot ---------- */}
      <div className="prov">
        <div className="phead">
          <div className="badge" style={{ background: "rgba(255,255,255,0.10)", color: "#f5f5f7" }}>
            <Icon path={COPILOT_PATH} />
          </div>
          <span className="pname">Copilot</span>
          {g.plan && <span className="ptag">{g.plan}</span>}
        </div>
        {g.error ? <div className="err">{g.error}</div> : (
          <div>
            {bars.map((q) => {
              const pct = Math.min(100, Math.max(0, q.pct || 0));
              return (
                <div className="metric" key={q.id}>
                  <div className="mtop">
                    <span className="mname">{COPILOT_NAMES[q.id] || q.id}</span>
                    <span className="mval">{num(q.used)}<span className="den"> / {num(q.entitlement)}</span></span>
                  </div>
                  <Track pct={pct} />
                  <div className="msub">{pct.toFixed(0)}% used{reset ? " · resets " + reset : ""}</div>
                </div>
              );
            })}
            {flags.length > 0 && (
              <div className="flags">
                {flags.map((q) => (
                  <span className="flag" key={q.id}>
                    {COPILOT_NAMES[q.id] || q.id}
                    {q.unlimited
                      ? <span className="inf">∞</span>
                      : <span style={{ opacity: 0.6 }}>—</span>}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
