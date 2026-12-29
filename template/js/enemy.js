import {loadScheme} from "./common.mjs";
import {loadEnemy} from "./unit.mjs";
import {EnemyStatsTable} from "./enemy_stat_table.mjs";
import * as Stage from './stage.mjs';

const modal = document.getElementById('modal-c');
const params = new URLSearchParams(location.search);
let enemyId = parseInt(params.get('id'));
if (isNaN(enemyId))
	enemyId = 0;

function namefor(v) {
	return v.twName || v.jpName || '？？？';
}

async function searchAppears() {
	modal.textContent = '載入中...';
	document.getElementById('modal').style.display = 'block';

	const {grpName: groupNames} = await loadScheme('stage', ['grpName']);

	let previousTd, previousMc, previousTd2, previousSm;
	const target = enemyId.toString(36);
	let tbl = document.createElement('table');
	tbl.classList.add('w3-table', 'w3-centered', 'Co');
	let tr = document.createElement('tr');
	tbl.appendChild(tr);
	let td = document.createElement('td');
	td.textContent = '分類';
	tr.appendChild(td);
	td = document.createElement('td');
	td.textContent = '地圖';
	tr.appendChild(td);
	tr.appendChild(td);
	td = document.createElement('td');
	td.textContent = '關卡';
	tr.appendChild(td);
	tbl.classList.add('w3-table', 'w3-centered', 'Co');
	modal.textContent = '';
	modal.appendChild(tbl);

	for await (const v of Stage.forEachStage()) {
		for (const group of v.enemyLines.split('|')) {
			if (group.slice(0, group.indexOf(',')) == target) {
				const mc = ~~(v.id / 1000000);
				const st = v.id % 1000;
				const sm = ~~((v.id - mc * 1000000) / 1000);
				const tr = document.createElement('tr');
				let td;

				if (previousMc == mc) {
					previousTd.rowSpan += 1;
				} else {
					td = document.createElement('td');
					td.textContent = groupNames[mc];
					tr.appendChild(td);
					previousTd = td;
					previousMc = mc;
					previousSm = null;
				}

				if (previousSm == sm) {
					previousTd2.rowSpan += 1;
				} else {
					const td0 = document.createElement('td');
					Stage.getMap(~~(v.id / 1000)).then(map => {
						td0.textContent = namefor(map);
					});
					tr.appendChild(td0);
					previousSm = sm;
					previousTd2 = td0;
				}

				td = document.createElement('td');
				const a = document.createElement('a');
				a.textContent = v.twName || v.jpName;
				a.href = `/stage.html?s=${mc}-${sm}-${st}`;
				a.target = a.target = '_blank';
				td.appendChild(a);
				tr.appendChild(td);

				tbl.appendChild(tr);
				break;
			}
		}
	}
}

loadEnemy(enemyId).then(enemy => {
	document.getElementById('loader').style.display = 'none';
	document.getElementById('main').style.display = 'block';

	let stageMult = params.get('mult') || params.get('mag');
	let stageAtkMult = params.get('atkMag');
	let stageCrownMult = params.get('stageMag');
	if (stageMult) {
		stageMult = parseInt(stageMult);
		if (isNaN(stageMult))
			stageMult = 100;
	} else {
		stageMult = 100;
	}
	if (stageAtkMult) {
		stageAtkMult = parseInt(stageAtkMult);
		if (isNaN(stageAtkMult))
			stageAtkMult = stageMult;
	} else {
		stageAtkMult = stageMult;
	}
	if (stageCrownMult) {
		stageCrownMult = parseInt(stageCrownMult);
		if (isNaN(stageCrownMult))
			stageCrownMult = 100;
	} else {
		stageCrownMult = 100;
	}
	new EnemyStatsTable({enemy, setTitle: true, stageMult, stageAtkMult, stageCrownMulti: stageCrownMult});

	const abar = document.getElementById('abar');
	const btn = abar.previousElementSibling;
	btn.onmouseover = function () {
		abar.style.display = 'block';
	};
	btn.onclick = function (event) {
		event.stopPropagation();
		event.preventDefault();
		abar.style.display = 'block';
	};
	window.onclick = function () {
		abar.style.display = 'none';
	};

	function addBarItem(text, action) {
		const a = document.createElement('a');
		a.textContent = text;
		if (action instanceof Function) {
			a.addEventListener('click', action);
		} else {
			a.href = action;
			a.target = '_blank';
		}
		a.classList.add('w3-bar-item');
		abar.appendChild(a);
		return a;
	}

	addBarItem('複製連結', function () {
		navigator.clipboard.writeText(location.href);
	}, false);
	const dbUrl = new URL(enemy.bcdbUrl);
	if (stageMult != 100) dbUrl.searchParams.set('mag', stageMult);
	addBarItem('超絕', dbUrl.href).rel = 'noreferrer';
	if (enemy.fandom)
		addBarItem('Miraheze Wiki', enemy.fandomUrl);
	addBarItem('搜尋出現關卡', searchAppears);
	addBarItem('ImgCut', `/imgcut.html?unit=${-(enemy.id + 1)}`);
	addBarItem('檢視動畫', enemy.animUrl);
	addBarItem('寶物科技設定', '/settings.html#treasure');
	addBarItem('DPS-距離圖表', `/dpsgraph_svg.html?units=${enemy.id}`);
});
