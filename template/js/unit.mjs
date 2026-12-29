import {
	AutoIdb,
	loadScheme,
	config,
	numStr,
	numStrT,
	round,
	floor,
	formatTemplate,
	displayRange,
} from './common.mjs';
const units_scheme = await loadScheme('units');

// Attack types
const ATK_SINGLE = 1;      // Single Attack 單體攻擊
const ATK_RANGE = 2;       // Area Attack 範圍攻擊
const ATK_LD = 4;          // Long Distance 遠距攻擊
const ATK_OMNI = 8;        // Omni strike 全方位攻擊
const ATK_KB_REVENGE = 16; // KB-Revenge 擊退反擊 [UNOFFICIAL]

// Traits
const TB_RED = 1;          // Red 紅色敵人
const TB_FLOAT = 2;        // Floating 飄浮敵人
const TB_BLACK = 4;        // Black 黑色敵人
const TB_METAL = 8;        // Metal 鋼鐵敵人
const TB_ANGEL = 16;       // Angel 天使敵人
const TB_ALIEN = 32;       // Alien 異星戰士
const TB_ZOMBIE = 64;      // Zombie 不死生物
const TB_RELIC = 128;      // Relic 古代種
const TB_WHITE = 256;      // Traitless 無屬性敵人
const TB_EVA = 512;        // EVA Angel 使徒
const TB_WITCH = 1024;     // Witch 魔女
const TB_DEMON = 2048;     // Aku 惡魔
const TB_INFN = 4096;      // Dojo Base 道場塔 [UNOFFICIAL]
const TB_BEAST = 8192;     // Behemoth 超獸
const TB_BARON = 16384;    // Colossus 超生命體
const TB_SAGE = 32768;     // Sage 超賢者
const TB_KAIJIN = 65536;   // 怪人
const TB_LAST = TB_KAIJIN;

// Immunities
const IMU_WAVE = 1;        // Immune to Wave 波動傷害無效
const IMU_STOP = 2;        // Immune to Stop 動作停止無效
const IMU_SLOW = 4;        // Immune to Slow 動作變慢無效
const IMU_KB = 8;          // Immune to Knockback 打飛敵人無效
const IMU_SURGE = 16;      // Immune to Surge 烈波傷害無效
const IMU_WEAK = 32;       // Immune to Weaken 攻擊力下降無效
const IMU_WARP = 64;       // Immune to Warp 傳送無效
const IMU_CURSE = 128;     // Immune to Curse 古代詛咒無效
const IMU_TOXIC = 256;     // Immune to Toxic 毒擊傷害無效
const IMU_BOSSWAVE = 512;  // Immune to Boss Shockwave 魔王震波無效 [UNOFFICIAL]
const IMU_EXPLOSION = 1024;// Immune to Explosion 爆波傷害無效
const IMU_DRAIN = 2048;    // Immune to Drain 延遲無效

// Abilities
const AB_STRENGTHEN = 1;   // Strengthen 攻擊力上升
const AB_SURVIVE = 2;       // Survive 死血存活
const AB_ATKBASE = 3;      // Base Destroyer 善於攻城
const AB_CRIT = 4;         // Critical 會心一擊
const AB_ZKILL = 5;        // Zombie Killer 終結不死
const AB_CKILL = 6;        // Soulstrike 靈魂攻擊
const AB_BREAK = 7;        // Barrier Breaker 破壞護盾
const AB_SHIELDBREAK = 8;  // Shield Piercing 破壞惡魔盾
const AB_SAVAGE = 9;            // Savage Blow 渾身一擊
const AB_BOUNTY = 10;      // Extra Money 得到很多金錢
const AB_METALIC = 11;     // Metal 鋼鐵特性
const AB_MINIWAVE = 12;    // Mini-Wave 小波動
const AB_WAVE = 13;        // Wave 波動
const AB_MINISURGE = 14;   // Mini-Surge 小烈波
const AB_SURGE = 15;       // Surge 烈波攻擊
const AB_WAVES = 16;       // Wave Shield 波動滅止
const AB_BAIL = 17;        // Colossus Slayer 超生命體特效
const AB_BSTHUNT = 18;     // Behemoth Slayer 超獸特效
const AB_WKILL = 19;       // Witch Killer 終結魔女
const AB_EKILL = 20;       // Eva Angel Killer 終結使徒
const AB_WEAK = 21;        // Weaken 使攻擊力下降
const AB_STOP = 22;        // Freeze 使動作停止
const AB_SLOW = 23;        // Slow 使動作變慢
const AB_ONLY = 24;        // Attacks Only 只能攻擊
const AB_GOOD = 25;        // Strong Against 善於攻擊
const AB_RESIST = 26;      // Resistant 很耐打
const AB_RESISTS = 27;     // Insanely Tough 超耐打
const AB_MASSIVE = 28;     // Massive Damage 超大傷害
const AB_MASSIVES = 29;    // Insane Damage 極度傷害
const AB_KB = 30;          // Knockback 打飛
const AB_WARP = 31;        // Warp 傳送
const AB_IMUATK = 32;      // Dodge Attack 攻擊無效
const AB_CURSE = 33;       // Curse 詛咒
const AB_BURROW = 34;      // Burrow 鑽地 [UNOFFICIAL]
const AB_REVIVE = 35;      // Revive 復活 [UNOFFICIAL]
const AB_POIATK = 36;      // Toxic 毒擊
const AB_SUICIDE = 37;     // Kamikaze(Suicide) 一次攻擊 [UNOFFICIAL]
const AB_BARRIER = 38;     // Barrier 護盾
const AB_DSHIELD = 39;     // Aku Shield 惡魔盾
const AB_COUNTER = 40;     // Counter-Surge 烈波反擊
const AB_DEATHSURGE = 41;  // Death Surge 遺留烈波
const AB_SAGE = 42;        // Sage Slayer 超賢者特效
const AB_SUMMON = 43;      // Conjure(Summon) 召喚
const AB_MK = 44;          // Metal Killer 鋼鐵殺手
const AB_EXPLOSION = 45;   // Explosion 爆波
const AB_KAIJIN = 46;      // 怪人特效
const AB_DRAIN = 47;       // Drain 延遲
const AB_SHORTENED_CD = 48;// Shortened Cooldown 縮短生產時間
const AB_CAT_COMBO = 49;   // New Cat Combo 新增貓咪聯組
const AB_DEBUF_UP = 50;    // Debuff Up 妨害效果增強

// Resist
const RES_WEAK = 0;        // Resist to Weaken 抗擊耐性
const RES_STOP = 1;        // Resist Freeze 動止耐性
const RES_SLOW = 2;        // Resist Slow 動慢耐性
const RES_KB = 3;          // Resist Knockback 抗飛耐性
const RES_WAVE = 4;        // Resist Wave 抗波耐性
const RES_SURGE = 5;       // Resist Surge Attack 抗烈波耐性
const RES_CURSE = 6;       // Resist Curse 抗古代詛咒耐性
const RES_TOXIC = 7;       // Resist Toxic 抗毒擊耐性
const RES_WARP = 8;        // Resist Warp 抗傳耐性

const TRAIT_ALL = TB_RED | TB_FLOAT | TB_BLACK | TB_METAL | TB_ANGEL | TB_ALIEN | TB_ZOMBIE
								| TB_RELIC | TB_WHITE | TB_EVA | TB_WITCH | TB_DEMON
								| TB_INFN | TB_BEAST | TB_BARON | TB_SAGE | TB_KAIJIN;
const TRAIT_NO_TREASURE = TB_DEMON | TB_EVA | TB_WITCH | TB_WHITE | TB_RELIC | TB_BEAST | TB_BARON | TB_SAGE | TB_KAIJIN;
const TRAIT_TREASURE = TB_RED | TB_FLOAT | TB_BLACK | TB_ANGEL | TB_ALIEN | TB_ZOMBIE | TB_METAL;
const TRAIT_ORB = TB_RED | TB_FLOAT | TB_BLACK | TB_METAL | TB_ANGEL | TB_ALIEN | TB_ZOMBIE | TB_RELIC | TB_DEMON;
const TRAIT_BASE = TB_RED | TB_FLOAT | TB_BLACK | TB_ANGEL | TB_ALIEN | TB_ZOMBIE | TB_RELIC;
const EFFECTS = new Set([
	AB_WEAK,
	AB_STOP,
	AB_SLOW,
	AB_ONLY,
	AB_GOOD,
	AB_RESIST,
	AB_RESISTS,
	AB_MASSIVE,
	AB_MASSIVES,
	AB_KB,
	AB_CURSE,
	AB_IMUATK,
]);
const ATK_MULTI_AB = new Set([
	AB_GOOD,
	AB_MASSIVE,
	AB_MASSIVES,

	AB_STRENGTHEN,
	AB_SAVAGE,
	AB_CRIT,
	AB_ATKBASE,

	AB_SURGE,
	AB_MINISURGE,
	AB_WAVE,
	AB_MINIWAVE,
	AB_EXPLOSION,

	AB_EKILL,
	AB_WKILL,
	AB_BAIL,
	AB_BSTHUNT,
	AB_SAGE,
	AB_KAIJIN,
]);
const HP_MULTI_AB = new Set([
	AB_GOOD,
	AB_RESIST,
	AB_RESISTS,
	AB_WEAK,

	AB_BSTHUNT,
	AB_BAIL,

	AB_EKILL,
	AB_WKILL,
	AB_SAGE,
	AB_KAIJIN,
]);
// Set.union is not supported in IOS 16.7 Safari
// https://caniuse.com/mdn-javascript_builtins_set_union
const MULTI_AB = new Set([...ATK_MULTI_AB, ...HP_MULTI_AB]);

function combineChances(count, chance) {
	let x = 1;
	for (let i = 0; i < count; ++i) x *= (100 - chance) / 100;
	return 1 - x;
}

// https://gist.github.com/battlecatsinfo/7d043065effd6c2397d7d9272c6aba83
function getCoverComplex(freq, pres, chance, duration) {
	const segments = [];
	const steps = new Set();

	outer: for (let now = 0; ;now -= freq) {
		for (let i = pres.length - 1; i >= 0; --i) {
			let start = now + pres[i];
			let end = start + duration;

			if (end < 0)
				break outer;

			start = Math.max(start, 0);
			end = Math.min(end, freq);

			if (start != end) {
				segments.push([start, end]);
				steps.add(start);
				steps.add(end);
			}
		}
	}
	let cover = 0;
	let count = 0;
	let last_f = 0;
	for (const f of Array.from(steps).sort((a, b) => a - b)) {
		if (f != last_f) {
			cover += combineChances(count, chance) * (f - last_f);
			last_f = f;
		}
		for (const [start, end] of segments) {
			if (start == f)
				++count;
			else if (end == f)
				--count;
		}
	}
	return 100 * cover / freq;
}

function getCoverSimple(p, durationF, attackF) {
	p /= 100;
	durationF /= attackF, attackF = ~~durationF, durationF -= attackF;
	return 100 * Math.min(1 - durationF * Math.pow(1 - p, 1 + attackF) - (1 - durationF) * Math.pow(1 - p, attackF), 1);
}

function getCoverUnit(unit, chance, duration) {
	if (!(unit.pre2 + unit.pre1)) return getCoverSimple(chance, duration, unit.attackF);
	const pres = [];
	for (let i = 4; 1 <= i; i >>= 1)
		if (unit.abi & i) switch (i) {
			case 1:
				pres.push(unit.pre2);
				break;

			case 2:
				pres.push(unit.pre1);
				break;

			case 4:
				pres.push(unit.pre);
		}
	return getCoverComplex(unit.attackF, pres, chance, duration);
}

function getCoverUnitStr(unit, chance, duration) {
	const cover = numStr(getCoverUnit(unit, chance, duration));
	return `${cover} %`;
}

class CatEnv {
	constructor({treasures, orbs, others} = {}) {
		Object.defineProperties(this, {
			_treasures: {
				value: [],
				enumerable: true,
			},
			_orbs: {
				value: {
					atk: [],
					hp: [],
					good: [],
					massive: [],
					resist: [],
				},
				enumerable: true,
			},
			_others: {
				value: {},
				enumerable: true,
			},
		});
		this.reset();

		Object.assign(this._treasures, treasures);
		for (const [prop, arr] of Object.entries(orbs ?? {})) {
			this.setOrbs(prop, arr);
		}
		for (const [prop, arr] of Object.entries(others ?? {})) {
			this.setOthers(prop, arr);
		}
	}

	reset() {
		this.resetTreasures();
		this.resetOrbs();
		this.resetOthers();
	}

	resetTreasures() {
		this._treasures.length = 0;
		Object.assign(this._treasures, config.getDefaultTreasures());
	}

	emptyTreasures() {
		this._treasures.fill(0);
	}

	resetOrbs() {
		for (const arr of Object.values(this._orbs)) {
			arr.length = 0;
		}
	}

	resetOthers() {
		for (let key in this._others) {
			delete this._others[key];
		}
	}

	getTreasure(idx) {
		return this._treasures[idx];
	}

	setTreasure(idx, value) {
		this._treasures[idx] = value;
	}

	getOrbs(type) {
		return this._orbs[type].slice();
	}

	addOrb(type, ...levels) {
		this._orbs[type].push(...levels);
	}

	setOrbs(type, levels) {
		this._orbs[type].length = 0;
		Object.assign(this._orbs[type], levels);
	}

	getOthers(idx) {
		return this._others[idx]?.slice() ?? [];
	}

	addOther(idx, ...values) {
		(this._others[idx] ??= []).push(...values);
	}

	setOthers(idx, values) {
		const arr = (this._others[idx] ??= []);
		arr.length = 0;
		Object.assign(arr, values);
	}

	get atk_t() {
		return 1 + 0.005 * this._treasures[0];
	}

	get hp_t() {
		return 1 + 0.005 * this._treasures[1];
	}

	get earn_r() {
		return 0.05 * (this._treasures[18] - 1);
	}

	get earn_t() {
		return 0.005 * this._treasures[3];
	}

	get cd_r() {
		return 6 * (this._treasures[17] - 1);
	}

	get cd_t() {
		return 0.3 * this._treasures[2];
	}

	get good_atk_t() {
		return this._treasures[23] / 1000;
	}

	get good_hp_t() {
		return this._treasures[23] / 3000;
	}

	get massive_t() {
		return this._treasures[23] / 300;
	}

	get resist_t() {
		return this._treasures[23] / 300;
	}

	get dur_t() {
		return 1 + this._treasures[23] / 1500;
	}

	get alien_t() {
		return 7 - this._treasures[21] / 100;
	}

	get alien_star_t() {
		return 16 - this._treasures[22] / 100;
	}

	get god1_t() {
		return 11 - (this._treasures[20] / 10);
	}

	get god2_t() {
		return 11 - (this._treasures[24] / 10);
	}

	get god3_t() {
		return 11 - (this._treasures[30] / 10);
	}

	get orb_atk() {
		return this._orbs.atk.reduce((rv, x) => rv + x, 0);
	}

	get orb_hp() {
		return 1 - this._orbs.hp.reduce((rv, x) => rv + (x << 2), 0) / 100;
	}

	get orb_good_hp() {
		return this._orbs.good.reduce((rv, x) => rv - 0.02 * x, 1);
	}

	get orb_good_atk() {
		return this._orbs.good.reduce((rv, x) => rv + 0.06 * x, 0);
	}

	get orb_massive() {
		return this._orbs.massive.reduce((rv, x) => rv + x / 10, 0);
	}

	get orb_resist() {
		return 1 - this._orbs.resist.reduce((rv, x) => rv + (x << 2) + x, 0) / 100;
	}

	// @TODO: rework this as a treasure?
	get base_resist() {
		return (this._others[1]?.[0] ?? 0) * 15 / 2000;
	}

	get combo_atk() {
		return (this._others[2] ?? []).reduce((rv, x) => rv + x / 100, 0);
	}

	get combo_hp() {
		return (this._others[3] ?? []).reduce((rv, x) => rv + x / 100, 0);
	}

	get combo_speed() {
		return (this._others[4] ?? []).reduce((rv, x) => rv + x / 100, 0);
	}

	get combo_cd() {
		return (this._others[5] ?? []).reduce((rv, x) => rv + x, 0);
	}

	get combo_crit() {
		return (this._others[6] ?? []).reduce((rv, x) => rv + x, 0);
	}

	get combo_good() {
		return (this._others[7] ?? []).reduce((rv, x) => rv + x / 100, 0);
	}

	get combo_massive() {
		return (this._others[8] ?? []).reduce((rv, x) => rv + x / 100, 0);
	}

	get combo_resist() {
		return (this._others[9] ?? []).reduce((rv, x) => rv + x / 100, 0);
	}

	get combo_slow() {
		return (this._others[10] ?? []).reduce((rv, x) => rv + x / 100, 0);
	}

	get combo_stop() {
		return (this._others[11] ?? []).reduce((rv, x) => rv + x / 100, 0);
	}

	get combo_weak() {
		return (this._others[12] ?? []).reduce((rv, x) => rv + x / 100, 0);
	}

	get combo_strengthen() {
		return (this._others[13] ?? []).reduce((rv, x) => rv + x, 0);
	}

	get combo_witch() {
		return (this._others[14] ?? []).reduce((rv, x) => rv + x / 100, 0);
	}

	get combo_eva() {
		return (this._others[15] ?? []).reduce((rv, x) => rv + x / 100, 0);
	}
}

class Unit {
	constructor() {
		if (new.target === Unit)
			throw new Error('Abstract Class cannot be instantiated');
	}

	get id() {
		return this.info.i;
	}

	get twName() {
		return this.info.twName;
	}

	get jpName() {
		return this.info.jpName;
	}

	get enName() {
		return this.info.enName;
	}

	get krName() {
		return this.info.krName;
	}

	get desc() {
		return this.info.desc;
	}

	get hp() {
		return ~~(round(this.info.hp * (this.alienMag ?? 1) * this.hpM) * this.stageM);
	}

	get thp() {
		return this.getthp();
	}

	get kb() {
		return this.info.kb;
	}

	get speed() {
		return this.info.speed;
	}

	get range() {
		return this.info.range;
	}

	get pre() {
		return this.info.pre;
	}

	get pre1() {
		return this.info.pre1;
	}

	get pre2() {
		return this.info.pre2;
	}

	get atkm() {
		return this.getatks().reduce((rv, x) => rv + x);
	}

	get atks() {
		return this.getatks();
	}

	get atk() {
		return this.getatks(0);
	}

	get atk1() {
		return this.getatks(1);
	}

	get atk2() {
		return this.getatks(2);
	}

	get tatks() {
		return this.gettatks({mode: 'max'});
	}

	get tba() {
		return this.info.tba;
	}

	get backswing() {
		return this.info.backswing;
	}

	get attackF() {
		return this.info.attackF;
	}

	get atkType() {
		return this.info.atkType;
	}

	get dps() {
		return 30 * this.atkm / this.attackF;
	}

	get tdps() {
		const atkm = this.gettatks({mode: 'expected'}).reduce((rv, x) => rv + x);
		return 30 * atkm / this.attackF;
	}

	get trait() {
		return this.info.trait;
	}

	get abi() {
		return this.info.abi;
	}

	get lds() {
		return this.info.lds;
	}

	get ldr() {
		return this.info.ldr;
	}

	get imu() {
		return this.info.imu;
	}

	get ab() {
		return this.info.ab;
	}

	get res() {
		return this.info.res;
	}

	getAbiString() {
		const abi = this.info.abi;
		let strs;
		return abi ? (strs = [], 4 & abi && strs.push('一'), 2 & abi && strs.push('二'),
		1 & abi && strs.push('三'), "，第" + strs.join(' / ') + "擊附加特性") : "";
	}

	getTraitShortNames(filter) {
		let trait = this.info.trait;

		if (filter)
			trait &= filter;

		if (!trait)
			return '';

		let s = "";
		for (let x = 1, i = 0; x <= TB_DEMON; x <<= 1, i++) {
			if (trait & x) {
				s += units_scheme.traits.short_names[i];
			}
		}
		return s;
	}

	getTraitNames(filter) {
		let trait = this.info.trait;

		if (filter)
			trait &= filter;

		if (!trait)
			return '';

		const idxs = [];
		for (let x = 1, i = 0; x <= TB_DEMON; x <<= 1, i++) {
			if (trait & x) {
				idxs.push(i);
			}
		}
		if (idxs.length === 1)
			return `（${units_scheme.traits.names[idxs[0]]}）`;

		return `（${this.getTraitShortNames(filter)}）敵人`;
	}

	* abilityDescriptions(layout) {
		const extra = {
			'star': this.info.pre1 ? '*' : '',
			'target': this.getTraitNames(),
		};

		for (const [k, v] of Object.entries(this.info.ab)) {
			const abNo = parseInt(k, 10);
			let params = v;
			let link;

			switch (abNo) {
				case AB_SURVIVE:
					params = [v];
					break;

				case AB_STRENGTHEN:
					params = [v[0], 100 + v[1] + catEnv.combo_strengthen];
					break;

				case AB_CRIT:
					params = [v + catEnv.combo_crit || 0];
					break;

				case AB_SAVAGE:
					params = [v[0], 100 + v[1]];
					break;

				case AB_WAVE:
				case AB_MINIWAVE:
					params = [v[0], v[1], displayRange(132.5 + v[1] * 200)];
					break;

				case AB_SURGE:
				case AB_MINISURGE:
					params = [v[0], v[3], displayRange(v[1]), displayRange(v[2]), numStrT(v[3] * 20)];
					break;

				case AB_BSTHUNT:
					params = [v[0], numStrT(v[1])];
					break;

				case AB_WEAK:
				case AB_STOP:
				case AB_SLOW:
				case AB_CURSE:
				case AB_IMUATK:
					{
						let du = (abNo === AB_WEAK) ? v[2] : v[1];

						switch (abNo) {
							case AB_WEAK:
								du = floor(du * (1 + catEnv.combo_weak));
								break;
							case AB_STOP:
								du = floor(du * (1 + catEnv.combo_stop));
								break;
							case AB_SLOW:
								du = floor(du * (1 + catEnv.combo_slow));
								break;
						}

						let du1 = du;

						if ((this.info.trait & TRAIT_TREASURE) && !(this.info.trait & TRAIT_NO_TREASURE))
							du1 = floor(du * catEnv.dur_t);

						let duStr = numStrT(du1);
						let coverStr = (abNo !== AB_IMUATK) ? getCoverUnitStr(this, v[0], du1) : '';

						if ((this.info.trait & TRAIT_TREASURE) && (this.info.trait & TRAIT_NO_TREASURE)) {
							du1 = floor(du * catEnv.dur_t);
							duStr += `（${numStrT(du1)}）`;
							if (abNo !== AB_IMUATK)
								coverStr += `（${getCoverUnitStr(this, v[0], du1)}）`;
						}

						params = [v[0], duStr, coverStr];
						if (abNo === AB_WEAK)
							params.push(v[1]);
					}
					break;
				case AB_KB:
					{
						let du;
						if (this.info.trait & TRAIT_TREASURE) {
							if (this.info.trait & TRAIT_NO_TREASURE) {
								du = `${numStr(165)}（${numStr(165 * 1.3)}）`;
							} else {
								du = numStr(165 * 1.3);
							}
						} else {
							du = numStr(165);
						}
						params = [v[0], du, numStrT(12)];
					}
					break;

				case AB_SUMMON:
					link = `/unit.html?id=${v}`;
					params = [v];
					break;

				case AB_MK:
					link = `/metal_killer.html?kill=${v}`;
					params = [v];
					break;

				case AB_EXPLOSION:
					params = [v[0], v[1], v[1] === v[2] ? '' : `~${v[2]}`];
					break;

				case AB_DEBUF_UP:
					params = [
						v[0],
						units_scheme.abilities.short_names[v[1]],
						v[2],
						v[3],
					];
					break;
			}
			const entry = units_scheme.abilities.descriptions[abNo];
			const template = (entry.length === 1) ? entry[0] : entry[layout - 1];
			const text = formatTemplate(template, params, extra);
			const tooltip = units_scheme.abilities.tooltips[abNo];

			yield {
				abNo,
				text,
				link,
				tooltip,
			};
		}
	}

	createResIcons(container) {
		if (!this.res)
			return;

		for (let [k, v] of Object.entries(this.res)) {
			k = parseInt(k, 10);
			const div = container.appendChild(document.createElement('div'));
			div.appendChild(new Image(40, 40)).src = `/img/i/r/${k}.png`;
			div.append(units_scheme.resists[k].replace('$', v));
		}
	}

	createImuIcons(container) {
		if (!this.imu)
			return;

		const div = container.appendChild(document.createElement('div'));
		const names = [];
		for (let x = 1, i = 0; x <= 2048; x <<= 1, ++i) {
			if (!(this.imu & x))
				continue;

			div.appendChild(new Image(40, 40)).src = `/img/i/m/${i}.png`;
			names.push(units_scheme.immunes[i]);
		}
		const text = (names.length === 1) ? `${names.join('')}無效` : `無效（${names.join('、')}）`;
		div.append(text);
	}

	abEnabled(atkIdx) {
		return this.abi & (1 << (2 - atkIdx));
	}

	get _atks() {
		const value = [this.info.atk, this.info.atk1, this.info.atk2];
		Object.defineProperty(this, '_atks', {value});
		return value;
	}

	getatks(i) {
		const m = this.atkM;

		let atks = this._atks;

		atks = (typeof i !== 'undefined') ? [atks[i]] : atks.filter((x, i) => !i || x);

		atks = atks.map(atk => {
			return ~~(round(atk * (this.alienMag ?? 1) * this.atkM) * this.stageM);
		});

		return (typeof i !== 'undefined') ? atks[0] : atks;
	}

	/**
	 * @typedef {(null|integer|integer[])} AbilityDataEntry
	 */

	/**
	 * @typedef {Object<number, AbilityDataEntry>} AbilityData
	 */

	/**
	 * @typedef {(Set|number[]|AbilityData)} AbilityFilter
	 */

	/**
	 * Get filtered ability data.
	 *
	 * @param {?AbilityFilter} [filter]
	 * @return {AbilityData}
	 */
	_getab(filter) {
		// null or undefined
		if (filter == null) {
			return this.ab;
		}

		if (filter instanceof Set) {
			const ab = {};
			for (const id of filter) {
				if (Object.hasOwn(this.ab, id)) {
					ab[id] = this.ab[id];
				}
			}
			return ab;
		}

		if (Array.isArray(filter)) {
			return filter.reduce((rv, id) => {
				if (Object.hasOwn(this.ab, id)) {
					rv[id] = this.ab[id];
				}
				return rv;
			}, {});
		}

		const ab = {};
		for (const id in filter) {
			if (Object.hasOwn(this.ab, id)) {
				ab[id] = typeof filter[id] !== 'undefined' ? filter[id] : this.ab[id];
			}
		}
		return ab;
	}

	/**
	 * Calculate ability-boosted HP.
	 *
	 * @param {Object} [options]
	 * @param {AbilityFilter} [options.filter] - the ability data filter.
	 * @return {number} the boosted HP
	 */
	getthp({
		filter: abFilter,
	} = {}) {
		const ab = this._getab(abFilter);
		let hp = this.hp;

		if (Object.hasOwn(ab, AB_DSHIELD)) {
			const v = ab[AB_DSHIELD];
			const s = ~~(round(v[0] * this.hpM) * this.stageM);
			hp += ~~(s + s * (v[1] / 100) * (this.kb - 1));
		}
		if (Object.hasOwn(ab, AB_BARRIER)) {
			const v = ab[AB_BARRIER];
			hp += v[0];
		}
		if (Object.hasOwn(ab, AB_REVIVE)) {
			const v = ab[AB_REVIVE];
			hp *= (1 + (v[2] / 100) * (v[0] >= 0 ? v[0] : 999));
		}

		if (Object.hasOwn(ab, AB_IMUATK)) {
			const v = ab[AB_IMUATK];
			hp /= ((100 - v[0]) / 100);
		}

		if (Object.hasOwn(ab, AB_WEAK)) {
			const v = ab[AB_WEAK];
			hp /= 1 - (getCoverUnit(this, v[0], v[2]) / 100) * ((100 - v[1]) / 100);
		}

		return hp;
	}

	/**
	 * Calculate ability-boosted attack damages.
	 *
	 * @param {Object} [options]
	 * @param {AbilityFilter} [options.filter] - the ability data filter.
	 * @param {string} [options.mode=expected] - the calculation mode:
	 *     "expected" for expected damage;
	 *     "max" for maximal possible damage.
	 * @param {boolean} [options.metal=true] - treat non-critical attack as 1
	 *     damage for a metal target.
	 * @param {boolean} [options.isBase=false] - target is base.
	 * @param {boolean} [options.isMetal=false] - target is metal.
	 * @return {number[]} the boosted attack damages
	 */
	gettatks({
		filter: abFilter,
		mode = 'expected',
		metal: metalMode = true,
		isBase = false,
		isMetal = false,
	} = {}) {
		const ab = this._getab(abFilter);
		let v;

		return this.getatks().map((atk, idx) => {
			if (atk === 0) {
				return atk;
			}

			if (this.abEnabled(idx)) {
				let rv = 1;

				if (Object.hasOwn(ab, AB_SURGE)) {
					v = ab[AB_SURGE];
					if (mode === 'max')
						rv += v[3];
					else
						rv += v[3] * v[0] / 100;
				} else if (Object.hasOwn(ab, AB_MINISURGE)) {
					v = ab[AB_MINISURGE];
					if (mode === 'max')
						rv += v[3] * 0.2;
					else
						rv += v[3] * v[0] / 500;
				}

				if (Object.hasOwn(ab, AB_EXPLOSION)) {
					v = ab[AB_EXPLOSION];
					if (mode === 'max')
						rv += 1;
					else
						rv += v[0] / 100;
				}

				if (!isBase && Object.hasOwn(ab, AB_WAVE)) {
					if (mode === 'max')
						++rv;
					else
						rv += ab[AB_WAVE][0] / 100;
				} else if (!isBase && Object.hasOwn(ab, AB_MINIWAVE)) {
					if (mode === 'max')
						rv += 0.2;
					else
						rv += ab[AB_MINIWAVE][0] / 500;
				}

				atk *= rv;

				if (Object.hasOwn(ab, AB_SAVAGE)) {
					v = ab[AB_SAVAGE];
					if (mode === 'max')
						atk *= 1 + v[1] / 100;
					else
						atk *= 1 + v[1] * v[0] / 10000;
				}

				// handle metal case specially at last
				if (Object.hasOwn(ab, AB_CRIT) && !(metalMode && isMetal)) {
					if (mode === 'max')
						atk *= 2;
					else
						atk *= 1 + ab[AB_CRIT] / 100;
				}
			}

			if (Object.hasOwn(ab, AB_STRENGTHEN)) {
				atk *= 1 + ab[AB_STRENGTHEN][1] / 100;
			}

			if (isBase && Object.hasOwn(ab, AB_ATKBASE)) {
				atk *= 4;
			}

			if (metalMode && isMetal) {
				const critRate = ab[AB_CRIT] ?? 0;
				const rate = this.abEnabled(idx) ? critRate / 100 : 0;
				const nonCritDmg = (() => {
					let rv = 1;
					if (this.abEnabled(idx)) {
						if (v = ab[AB_SURGE] || ab[AB_MINISURGE]) {
							rv += (mode === 'max') ? v[3] : v[3] * v[0] / 100;
						}
						if (v = ab[AB_WAVE] || ab[AB_MINIWAVE]) {
							rv += (mode === 'max') ? 1 : v[0] / 100;
						}
						if (Object.hasOwn(ab, AB_EXPLOSION)) {
							rv += (mode === 'max') ? 1 : v[0] / 100;
						}
					}
					return rv;
				})();
				if (mode === 'max')
					return rate ? 2 * atk : nonCritDmg;
				else
					return (2 * atk * rate) + (nonCritDmg * (1 - rate));
			}

			return atk;
		});
	}

	hasAb(ab) {
		return Object.hasOwn(this.ab, ab);
	}

	hasRes(r) {
		return Object.hasOwn(this.res ?? {}, r);
	}

	getCover(chance, duration) {
		if (!(chance && duration)) { return 0; }
		return getCoverUnit(this, chance, duration);
	}

	get waveLv() {
		return this.ab[AB_WAVE]?.[1] ?? 0;
	}

	get miniWaveLv() {
		return this.ab[AB_MINIWAVE]?.[1] ?? 0;
	}

	get surgeLv() {
		return this.ab[AB_SURGE]?.[3] ?? 0;
	}

	get miniSurgeLv() {
		return this.ab[AB_MINISURGE]?.[3] ?? 0;
	}

	get waveProb() {
		return this.ab[AB_WAVE]?.[0] ?? 0;
	}

	get miniWaveProb() {
		return this.ab[AB_MINIWAVE]?.[0] ?? 0;
	}

	get surgeProb() {
		return this.ab[AB_SURGE]?.[0] ?? 0;
	}

	get miniSurgeProb() {
		return this.ab[AB_MINISURGE]?.[0] ?? 0;
	}

	get dodgeTime() {
		return this.ab[AB_IMUATK]?.[1] ?? 0;
	}

	get dodgeProb() {
		return this.ab[AB_IMUATK]?.[0] ?? 0;
	}

	get critProb() {
		return this.ab[AB_CRIT] ?? 0;
	}

	get slowTime() {
		return this.ab[AB_SLOW]?.[1] ?? 0;
	}

	get slowProb() {
		return this.ab[AB_SLOW]?.[0] ?? 0;
	}

	get stopTime() {
		return this.ab[AB_STOP]?.[1] ?? 0;
	}

	get stopProb() {
		return this.ab[AB_STOP]?.[0] ?? 0;
	}

	get knockbackProb() {
		return this.ab[AB_KB]?.[0] ?? 0;
	}

	get weakTime() {
		return this.ab[AB_WEAK]?.[2] ?? 0;
	}

	get weakProb() {
		return this.ab[AB_WEAK]?.[0] ?? 0;
	}

	get weakExtent() {
		return this.ab[AB_WEAK]?.[1] ?? 0;
	}

	get curseTime() {
		return this.ab[AB_CURSE]?.[1] ?? 0;
	}

	get curseProb() {
		return this.ab[AB_CURSE]?.[0] ?? 0;
	}

	get slowCover() {
		return this.getCover(this.slowProb, this.slowTime);
	}

	get stopCover() {
		return this.getCover(this.stopProb, this.stopTime);
	}

	get weakCover() {
		return this.getCover(this.weakProb, this.weakTime);
	}

	get curseCover() {
		return this.getCover(this.curseProb, this.curseTime);
	}

	get strengthenExtent() {
		return this.ab[AB_STRENGTHEN]?.[1] ?? 0;
	}

	get lethalProb() {
		return this.ab[AB_SURVIVE] ?? 0;
	}

	get savageExtent() {
		return this.ab[AB_SAVAGE]?.[1] ?? 0;
	}

	get savageProb() {
		return this.ab[AB_SAVAGE]?.[0] ?? 0;
	}

	__talent_status(code) {
		const talents = this.talents;

		switch (code) {
			case 0:
				return talents ? 0 : 1;
			case 1:
				return talents ? 1 : 0;
			case 2:
				if (!talents)
					return 0;
				for (let i = 1; i < 155; i += 14) {
					if (!talents[i])
						break;

					if (talents[i + 13] === 1)
						return 1;
				}
		}

		return 0;
	}

	__has_talent(no) {
		const talents = this.talents;

		if (!talents)
			return;

		for (let i = 1; i < 155; i += 14) {
			if (!talents[i])
				break;

			if (talents[i] === no)
				return 1;
		}
		return 0;
	}

	__hasab(ab) {
		return this.hasAb(ab);
	}

	__hasres(r) {
		return this.hasRes(r);
	}

	__imu() {
		return this.imu;
	}

	__id() {
		return this.id;
	}

	__hp() {
		return this.hp;
	}

	__thp() {
		return this.thp;
	}

	__atk() {
		return this.atkm;
	}

	__attack() {
		return this.atkm;
	}

	__tatk() {
		return this.tatks.reduce((rv, x) => rv + x);
	}

	__atkcount() {
		let c = 1;
		if (this.pre1) {
			c += 1;
			if (this.pre2)
				c += 1;
		}
		return c;
	}

	__range_min() {
		if (this.atkType & ATK_LD) {
			return Math.min.apply(null, this.lds);
		}
		if (this.atkType & ATK_OMNI) {
			return Math.min.apply(null, this.lds.map((x, i) => x + this.ldr[i]));
		}
		return this.range;
	}

	__range_max() {
		if (this.atkType & ATK_LD) {
			return Math.max.apply(null, this.lds.map((x, i) => x + this.ldr[i]));
		}
		if (this.atkType & ATK_OMNI) {
			return Math.max.apply(null, this.lds);
		}
		return this.range;
	}

	__reach_base() {
		if (!this.lds) return this.range;
		return this.lds[0] > 0 ? this.lds[0] : this.range;
	}

	__range_interval() {
		return this.lds ? Math.abs(this.ldr[0]) : 0;
	}

	__range_interval_max() {
		if (this.atkType & (ATK_LD | ATK_OMNI)) {
			return Math.max.apply(null, this.ldr.map(Math.abs));
		}
		return 0;
	}

	__dps() {
		return this.dps;
	}

	__tdps() {
		return this.tdps;
	}

	__tba() {
		return this.tba;
	}

	__pre() {
		return this.pre;
	}

	__pre1() {
		return this.pre1;
	}

	__pre2() {
		return this.pre2;
	}

	__kb() {
		return this.kb;
	}

	__trait() {
		return this.trait;
	}

	__range() {
		return this.range;
	}

	__attackf() {
		return this.attackF;
	}

	__attacks() {
		return this.attackF / 30;
	}

	__revenge() {
		return 0 != (this.atkType & ATK_KB_REVENGE);
	}

	__backswing() {
		return this.backswing;
	}

	__speed() {
		return this.speed;
	}

	__atktype() {
		return this.atkType;
	}

	__wavelv() {
		return this.waveLv;
	}

	__miniwavelv() {
		return this.miniWaveLv;
	}

	__surgelv() {
		return this.surgeLv;
	}

	__minisurgelv() {
		return this.miniSurgeLv;
	}

	__wave_prob() {
		return this.waveProb;
	}

	__mini_wave_prob() {
		return this.miniWaveProb;
	}

	__surge_prob() {
		return this.surgeProb;
	}

	__mini_surge_prob() {
		return this.miniSurgeProb;
	}

	__dodge_time() {
		return this.dodgeTime;
	}

	__dodge_prob() {
		return this.dodgeProb;
	}

	__crit() {
		return this.critProb;
	}

	__slow_time() {
		return this.slowTime;
	}

	__slow_prob() {
		return this.slowProb;
	}

	__stop_time() {
		return this.stopTime;
	}

	__stop_prob() {
		return this.stopProb;
	}

	__knockback_prob() {
		return this.knockbackProb;
	}

	__weak_time() {
		return this.weakTime;
	}

	__weak_prob() {
		return this.weakProb;
	}

	__weak_extent() {
		return this.weakExtent;
	}

	__curse_time() {
		return this.curseTime;
	}

	__curse_prob() {
		return this.curseProb;
	}

	__slow_cover() {
		return this.slowCover;
	}

	__stop_cover() {
		return this.stopCover;
	}

	__weak_cover() {
		return this.weakCover;
	}

	__curse_cover() {
		return this.curseCover;
	}

	__strengthen_extent() {
		return this.strengthenExtent;
	}

	__lethal_prob() {
		return this.lethalProb;
	}

	__savage_extent() {
		return this.savageExtent;
	}

	__savage_prob() {
		return this.savageProb;
	}
}

class CatForm extends Unit {
	constructor(props = {}) {
		super();
		// make non-structured-cloneable by setting enumerable=false
		Object.defineProperties(this, {
			base: {value: props.base},
			env: {value: props.env ?? catEnv, writable: true, configurable: true},
			info: {value: props.info, enumerable: true},
			hpM: {value: props.hpM ?? 1, writable: true, configurable: true, enumerable: true},
			hpM2: {value: props.hpM ?? 1, writable: true, configurable: true, enumerable: true},
			atkM: {value: props.atkM ?? 1, writable: true, configurable: true, enumerable: true},
			atkM2: {value: props.atkM2 ?? 1, writable: true, configurable: true, enumerable: true},
			_baseLv: {value: props._baseLv ?? 1, writable: true, configurable: true, enumerable: true},
			_plusLv: {value: props._plusLv ?? 0, writable: true, configurable: true, enumerable: true},
		});
	}

	clone() {
		return new this.constructor(Object.assign({
			base: this.base,
			env: this.env,
		}, structuredClone(this)));
	}

	get id() {
		return this.base.id;
	}

	get lvc() {
		return this.info.lvc;
	}

	get price() {
		return 1.5 * this.info.price;
	}

	set price(value) {
		this.info.price = value;
	}

	get hp() {
		let ret = round(this.info.hp * this.getLevelMulti());
		ret = ~~(ret * this.env.hp_t);
		ret = ~~(ret * (1 + this.env.combo_hp));
		if (this.hpM !== 1 || this.hpM2 !== 1) {
			ret = ~~(ret * this.hpM);
			ret = ~~(ret * this.hpM2);
		}
		return ret;
	}

	hpAgainst(traits) {
		return this.getthp({traits});
	}

	get speed() {
		return ~~(super.speed * (1 + this.env.combo_speed));
	}

	set speed(value) {
		this.info.speed = value;
	}

	get tba() {
		return super.tba;
	}

	set tba(value) {
		this.info.tba = value;

		if (value <= 12)
			this.info.atkType |= ATK_KB_REVENGE;
	}

	get attackF() {
		return super.attackF;
	}

	set attackF(value) {
		this.info.attackF = value;
	}

	get trait() {
		return super.trait;
	}

	set trait(value) {
		this.info.trait = value;
	}

	get imu() {
		return super.imu;
	}

	set imu(value) {
		this.info.imu = value;
	}

	get res() {
		return super.res;
	}

	get ab() {
		return super.ab;
	}

	set ab(value) {
		this.info.ab = value;
	}

	get cd() {
		return Math.max(60, this.info.cd - this.env.cd_r - this.env.cd_t - ~~(this.env.combo_cd / 10));
	}

	set cd(value) {
		this.info.cd = value;
	}

	get icon() {
		const eggId = this.base.eid?.[this.lvc];
		return (typeof eggId !== 'undefined') ?
			`/img/s/${eggId}/${this.lvc}.png` :
			`/img/u/${this.id}/${this.lvc}.png`;
	}

	get baseLv() {
		return this._baseLv;
	}

	set baseLv(value) {
		this._baseLv = Math.max(Math.min(value, this.base.maxBaseLv), 1);
	}

	get plusLv() {
		return this._plusLv;
	}

	set plusLv(value) {
		this._plusLv = Math.max(Math.min(value, this.base.maxPlusLv), 0);
	}

	get level() {
		return this._baseLv + this._plusLv;
	}

	set level(value) {
		this.baseLv = value;
		this.plusLv = value - this.baseLv;
	}

	getLevelMulti(level = this.level) {
		return this.base.getLevelMulti(level);
	}

	getatks(i) {
		const m = this.getLevelMulti();

		let atks = this._atks;

		atks = (typeof i !== 'undefined') ? [atks[i]] : atks.filter((x, i) => !i || x);

		atks = atks.map(atk => {
			let ret = round(atk * m);
			ret = ~~(ret * this.env.atk_t);
			ret = ~~(ret * (1 + this.env.combo_atk));

			if (this.atkM !== 1 || this.atkM2 !== 1) {
				ret = ~~(ret * this.atkM);
				ret = ~~(ret * this.atkM2);
			}

			return ret;
		});

		return (typeof i !== 'undefined') ? atks[0] : atks;
	}

	/**
	 * Calculate ability-boosted HP.
	 *
	 * @param {Object} [options]
	 * @param {integer} [options.traits] - the traits of the attacker; omit for
	 *     general case.
	 * @param {AbilityFilter} [options.filter] - the ability data filter.
	 * @return {number} the boosted HP
	 */
	getthp({
		traits,
		filter: abFilter,
	} = {}) {
		traits = traits ?? TRAIT_ALL;
		const ab = this._getab(abFilter);
		let hp = this.hp;
		if ((traits & TB_WITCH) && Object.hasOwn(ab, AB_WKILL))
			return hp * 10 * (1 + this.env.combo_witch);
		if ((traits & TB_EVA) && Object.hasOwn(ab, AB_EKILL))
			return hp * 5 * (1 + this.env.combo_eva);

		const t = this.trait & traits;
		const buff_t = t & TRAIT_TREASURE;
		const buff_o = traits & TRAIT_ORB && this.lvc >= 2;
		if (t) {
			if (Object.hasOwn(ab, AB_RESIST)) {
				hp *= (4 + (buff_t ? this.env.resist_t : 0)) / ((buff_o ? this.env.orb_resist : 1) * (1 - this.env.combo_resist));
			} else if (Object.hasOwn(ab, AB_RESISTS)) {
				hp *= 6 + (buff_t ? this.env.resist_t : 0);
			} else if (Object.hasOwn(ab, AB_GOOD)) {
				hp /= (buff_o ? this.env.orb_good_hp : 1) * (1 - this.env.combo_good) * (0.5 - (buff_t ? this.env.good_hp_t : 0));
			}
			if (Object.hasOwn(ab, AB_IMUATK)) {
				hp /= ((100 - ab[AB_IMUATK][0]) / 100);
			}
			if (Object.hasOwn(ab, AB_WEAK)) {
				const v = ab[AB_WEAK];
				hp /= 1 - (getCoverUnit(this, v[0], v[2]) / 100) * ((100 - v[1]) / 100);
			}
		}
		if ((traits & TB_BEAST) && Object.hasOwn(ab, AB_BSTHUNT)) {
			hp /= 0.6;
		} else if ((traits & TB_BARON) && Object.hasOwn(ab, AB_BAIL)) {
			hp /= 0.7;
		} else if ((traits & TB_SAGE) && Object.hasOwn(ab, AB_SAGE)) {
			hp /= 0.5;
		} else if ((traits & TB_KAIJIN) && Object.hasOwn(ab, AB_KAIJIN)) {
			hp /= 0.4;
		}

		if (traits & TRAIT_BASE)
			hp /= 1 - this.env.base_resist;

		if (buff_o)
			hp /= this.env.orb_hp;

		return hp;
	}

	/**
	 * Calculate ability-boosted attack damages.
	 *
	 * @param {Object} [options]
	 * @param {integer} [options.traits] - the traits of the target; omit for
	 *     general case.
	 * @param {AbilityFilter} [options.filter] - the ability data filter.
	 * @param {string} [options.mode=expected] - the calculation mode:
	 *     "expected" for expected damage;
	 *     "max" for maximal possible damage.
	 * @param {boolean} [options.metal=true] - treat non-critical attack as 1
	 *     damage for a metal enemy.
	 * @return {number[]} the boosted attack damages
	 */
	gettatks({
		traits,
		filter: abFilter,
		mode = 'expected',
		metal: metalMode = true,
	} = {}) {
		traits = traits ?? TRAIT_ALL ^ (TB_EVA | TB_WITCH | TB_INFN) ^ (metalMode ? TB_METAL : 0);

		const ab = this._getab(abFilter);

		// note false positive for few cases with (traits === 0 && speed !== 0), e.g. enemy 19, 20
		const isBase = traits & TB_INFN || traits === 0;

		const isMetal = traits & TB_METAL;
		let v;

		return this.getatks().map((atk, idx) => {
			if (atk === 0) {
				return atk;
			}

			if (Object.hasOwn(ab, AB_ONLY) && !(this.trait & traits) && !isBase) {
				return 0;
			}

			if (this.abEnabled(idx)) {
				let rv = 1;

				if (Object.hasOwn(ab, AB_SURGE)) {
					v = ab[AB_SURGE];
					if (mode === 'max')
						rv += v[3];
					else
						rv += v[3] * v[0] / 100;
				} else if (Object.hasOwn(ab, AB_MINISURGE)) {
					v = ab[AB_MINISURGE];
					if (mode === 'max')
						rv += v[3] * 0.2;
					else
						rv += v[3] * v[0] / 500;
				}

				if (Object.hasOwn(ab, AB_EXPLOSION)) {
					v = ab[AB_EXPLOSION];
					if (mode === 'max')
						rv += 1;
					else
						rv += v[0] / 100;
				}

				// specially exclude bases they all have IMU_WAVE
				if (!isBase && Object.hasOwn(ab, AB_WAVE)) {
					if (mode === 'max')
						++rv;
					else
						rv += ab[AB_WAVE][0] / 100;
				} else if (!isBase && Object.hasOwn(ab, AB_MINIWAVE)) {
					if (mode === 'max')
						rv += 0.2;
					else
						rv += ab[AB_MINIWAVE][0] / 500;
				}

				atk *= rv;

				if (Object.hasOwn(ab, AB_SAVAGE)) {
					v = ab[AB_SAVAGE];
					if (mode === 'max')
						atk *= 1 + v[1] / 100;
					else
						atk *= 1 + v[1] * v[0] / 10000;
				}

				// handle metal case specially at last
				if (Object.hasOwn(ab, AB_CRIT) && !(metalMode && isMetal)) {
					if (mode === 'max')
						atk *= 2;
					else
						atk *= 1 + (ab[AB_CRIT] + this.env.combo_crit) / 100;
				}
			}

			if (Object.hasOwn(ab, AB_STRENGTHEN)) {
				atk *= 1 + (ab[AB_STRENGTHEN][1] + this.env.combo_strengthen) / 100;
			}

			if (isBase && Object.hasOwn(ab, AB_ATKBASE))
				return atk * 4;

			if ((traits & TB_BEAST) && Object.hasOwn(ab, AB_BSTHUNT)) {
				atk *= 2.5;
			} else if ((traits & TB_BARON) && Object.hasOwn(ab, AB_BAIL)) {
				atk *= 1.6;
			} else if ((traits & TB_SAGE) && Object.hasOwn(ab, AB_SAGE)) {
				atk *= 1.2;
			} else if ((traits & TB_KAIJIN) && Object.hasOwn(ab, AB_KAIJIN)) {
				atk *= 2.5;
			}

			if (Object.hasOwn(ab, AB_EKILL) && (traits & TB_EVA))
				return atk * 5 * (1 + this.env.combo_eva);

			if (Object.hasOwn(ab, AB_WKILL) && (traits & TB_WITCH))
				return atk * 5 * (1 + this.env.combo_witch);

			const t = this.trait & traits;
			const buff_t = t & TRAIT_TREASURE;
			const buff_o = traits & TRAIT_ORB && this.lvc >= 2;
			if (t) {
				if (Object.hasOwn(ab, AB_MASSIVE)) {
					atk *= (1 + this.env.combo_massive) * (3 + (buff_t ? this.env.massive_t : 0)) + (buff_o ? this.env.orb_massive : 0);
				} else if (Object.hasOwn(ab, AB_MASSIVES)) {
					atk *= 5 + (buff_t ? this.env.massive_t : 0);
				} else if (Object.hasOwn(ab, AB_GOOD)) {
					atk *= (1 + this.env.combo_good) * (1.5 + (buff_t ? this.env.good_atk_t : 0)) + (buff_o ? this.env.orb_good_atk : 0);
				}
			}

			if (metalMode && isMetal) {
				const critRate = ab[AB_CRIT] ?? 0;
				const rate = this.abEnabled(idx) ? critRate / 100 : 0;
				const nonCritDmg = (() => {
					let rv = 1;
					if (this.abEnabled(idx)) {
						if (v = ab[AB_SURGE] || ab[AB_MINISURGE]) {
							rv += (mode === 'max') ? v[3] : v[3] * v[0] / 100;
						}
						if (Object.hasOwn(ab, AB_EXPLOSION)) {
							v = ab[AB_EXPLOSION];
							if (mode === 'max')
								rv += 1;
							else
								rv += v[0] / 100;
						}
						// specially exclude bases
						if (!isBase && (v = ab[AB_WAVE] || ab[AB_MINIWAVE])) {
							rv += (mode === 'max') ? 1 : v[0] / 100;
						}
					}
					return rv;
				})();
				if (mode === 'max')
					return rate ? 2 * atk : nonCritDmg;
				else
					return (2 * atk * rate) + (nonCritDmg * (1 - rate));
			}

			if (buff_o && this.env.orb_atk > 0) {
				const buff = this.env.orb_atk * this._atks[idx];
				atk += buff;
				if (this.abEnabled(idx)) {
					if (v = ab[AB_SURGE] || ab[AB_MINISURGE]) {
						if (mode === 'max')
							atk += buff * v[3];
						else
							atk += buff * v[3] * v[0] / 100;
					}

					// specially exclude bases
					if (!isBase && (v = ab[AB_WAVE] || ab[AB_MINIWAVE])) {
						if (mode === 'max')
							atk += buff;
						else
							atk += buff * v[0] / 100;
					}

					if (v = ab[AB_EXPLOSION]) {
						if (mode === 'max')
							atk += buff;
						else
							atk += buff * v[0] / 100;
					}
				}
			}

			return atk;
		});
	}

	dpsAgainst(traits) {
		const atkm = this.gettatks({traits, mode: 'expected'}).reduce((rv, x) => rv + x);
		return 30 * atkm / this.attackF;
	}

	createTraitIcons(container) {
		if (!this.info.trait)
			return;

		const div = container.appendChild(document.createElement('div'));
		for (let x = 1, i = 0; x <= TB_DEMON; x <<= 1, ++i) {
			if (!(this.info.trait & x))
				continue;

			container.appendChild(new Image(40, 40)).src = `/img/i/e/${i}.png`;
		}
	}

	get talents() {
		return this.base.talents;
	}

	/**
	 * @param {integer} [type] - the type of talents to apply: 0 for talents;
	 *     1 for super talents; and undefined/null for any type.
	 */
	maxTalentLevels(type = null) {
		const talents = this.talents;
		const rv = [];
		for (let i = 1; i < 155 && talents[i]; i += 14)
			if (type === null || type === talents[i + 13])
				rv.push(talents[i + 1] || 1);
		return rv;
	}

	* forEachTalent(isSuper = false) {
		const talents = this.talents;

		if (!talents)
			return;

		for (let i = 1; i < 155; i += 14) {
			if (!talents[i])
				break;

			if (isSuper !== (talents[i + 13] === 1))
				continue;

			yield {
				type: talents[i],
				maxLv: talents[i + 1] || 1,
				name: units_scheme.talents.names[talents[i]],
				cost: talents[i + 11] - 1,
				data: talents.subarray(i + 2, i + 10),
			};
		}
	}

	applyTalent(talent, level) {
		if (!level) return;
		let t, x, y, z;
		level -= 1;
		const maxLv = talent[1] - 1;
		const inc1 = ~~(talent[2] + level * (talent[3] - talent[2]) / maxLv);
		const inc2 = ~~(talent[4] + level * (talent[5] - talent[4]) / maxLv);
		const inc3 = ~~(talent[6] + level * (talent[7] - talent[6]) / maxLv);
		const inc4 = ~~(talent[8] + level * (talent[9] - talent[8]) / maxLv);
		switch (talent[0]) {
			case 1:
				t = this.ab[AB_WEAK];
				x = inc2 + (t ? t[2] : 0); // duration
				y = inc1 + (t ? t[0] : 0); // chance
				z = (inc3 ? (100 - inc3) : 0) + (t ? t[1] : 0); // power
				this.ab[AB_WEAK] = [y, z, x];
				break;

			case 2:
				t = this.ab[AB_STOP];
				x = inc2 + (t ? t[1] : 0); // duration
				y = inc1 + (t ? t[0] : 0); // chance
				this.ab[AB_STOP] = [y, x];
				break;

			case 3:
				t = this.ab[AB_SLOW];
				x = inc2 + (t ? t[1] : 0); // duration
				y = inc1 + (t ? t[0] : 0); // chance
				this.ab[AB_SLOW] = [y, x];
				break;

			case 4:
				this.ab[AB_ONLY] = null;
				break;

			case 5:
				this.ab[AB_GOOD] = null;
				break;

			case 6:
				this.ab[AB_RESIST] = null;
				break;

			case 7:
				this.ab[AB_MASSIVE] = null;
				break;

			case 8:
				t = this.ab[AB_KB];
				x = inc1 + (t ? t[0] : 0); // chance
				this.ab[AB_KB] = [x];
				break;

			case 10:
				t = this.ab[AB_STRENGTHEN];
				x = t ? t[0] : (100 - inc1); // HP Trigger
				y = inc2 + (t ? t[1] : 0); // attack
				this.ab[AB_STRENGTHEN] = [x, y];
				break;

			case 11:
				t = this.ab[AB_SURVIVE];
				x = inc1 + (t || 0); // chance
				this.ab[AB_SURVIVE] = x;
				break;

			case 12:
				this.ab[AB_ATKBASE] = null;
				break;

			case 13:
				t = this.ab[AB_CRIT];
				x = inc1 + (t || 0); // chance
				this.ab[AB_CRIT] = x;
				break;

			case 14:
				this.ab[AB_ZKILL] = null;
				break;

			case 15:
				t = this.ab[AB_BREAK];
				x = inc1 + (t ? t[0] : 0); // chance
				this.ab[AB_BREAK] = [x];
				break;

			case 16:
				this.ab[AB_BOUNTY] = null;
				break;

			case 17:
				t = this.ab[AB_WAVE];
				x = inc1 + (t ? t[0] : 0);
				y = inc2 + (t ? t[1] : 0);
				this.ab[AB_WAVE] = [x, y];
				break;

			case 18:
				this.res[RES_WEAK] = inc1;
				break;

			case 19:
				this.res[RES_STOP] = inc1;
				break;

			case 20:
				this.res[RES_SLOW] = inc1;
				break;

			case 21:
				this.res[RES_KB] = inc1;
				break;

			case 22:
				this.res[RES_WAVE] = inc1;
				break;

			case 23:
				this.ab[AB_WAVES] = null;
				break;

			case 24:
				this.res[RES_WARP] = inc1;
				break;

			case 25:
				this.price = this.info.price - inc1;
				break;

			case 26:
				this.cd = this.info.cd - inc1;
				break;

			case 27:
				this.speed = this.info.speed + inc1;
				break;

			case 29:
				this.imu |= IMU_CURSE;
				break;

			case 30:
				this.res[RES_CURSE] = inc1;
				break;

			case 31:
				this.atkM = 1 + inc1 / 100;
				break;

			case 32:
				this.hpM = 1 + inc1 / 100;
				break;

			case 33:
				this.trait |= TB_RED;
				break;

			case 34:
				this.trait |= TB_FLOAT;
				break;

			case 35:
				this.trait |= TB_BLACK;
				break;

			case 36:
				this.trait |= TB_METAL;
				break;

			case 37:
				this.trait |= TB_ANGEL;
				break;

			case 38:
				this.trait |= TB_ALIEN;
				break;

			case 39:
				this.trait |= TB_ZOMBIE;
				break;

			case 40:
				this.trait |= TB_RELIC;
				break;

			case 41:
				this.trait |= TB_WHITE;
				break;

			case 42:
				this.trait |= TB_WITCH;
				break;

			case 43:
				this.trait |= TB_EVA;
				break;

			case 44:
				this.imu |= IMU_WEAK;
				break;

			case 45:
				this.imu |= IMU_STOP;
				break;

			case 46:
				this.imu |= IMU_SLOW;
				break;

			case 47:
				this.imu |= IMU_KB;
				break;

			case 48:
				this.imu |= IMU_WAVE;
				break;

			case 49:
				this.imu |= IMU_WARP;
				break;

			case 50:
				t = this.ab[AB_SAVAGE];
				x = inc1 + (t ? t[0] : 0); // chance
				y = inc2 + (t ? t[1] : 0); // power
				this.ab[AB_SAVAGE] = [x, y];
				break;

			case 51:
				t = this.ab[AB_IMUATK];
				x = inc1 + (t ? t[0] : 0); // chance
				y = inc2 + (t ? t[1] : 0); // duration
				this.ab[AB_IMUATK] = [x, y];
				break;

			case 52:
				this.res[RES_TOXIC] = inc1;
				break;

			case 53:
				this.imu |= IMU_TOXIC;
				break;

			case 54:
				this.res[RES_SURGE] = inc1;
				break;

			case 55:
				this.imu |= IMU_SURGE;
				break;

			case 56:
				t = this.ab[AB_SURGE];
				x = inc1 + (t ? t[0] : 0); // chance
				y = inc2 + (t ? t[3] : 0); // level
				z = inc3 >> 2;
				this.ab[AB_SURGE] = [x, z, z + (inc4 >> 2), y];
				break;

			case 57:
				this.trait |= TB_DEMON;
				break;

			case 58:
				t = this.ab[AB_SHIELDBREAK];
				x = inc1 + (t ? t[0] : 0); // chance
				this.ab[AB_SHIELDBREAK] = [x];
				break;

			case 59:
				this.ab[AB_CKILL] = null;
				break;

			case 60:
				t = this.ab[AB_CURSE];
				x = inc2 + (t ? t[1] : 0); // chance
				y = inc1 + (t ? t[0] : 0); // duration
				this.ab[AB_CURSE] = [y, x];
				break;

			case 61:
				this.tba = ~~(this.tba * (100 - inc1) / 100);
				this.attackF = (this.pre2 || this.pre1 || this.pre) + Math.max(this.backswing, this.tba - 1);
				break;

			case 62:
				t = this.ab[AB_MINIWAVE];
				x = inc1 + (t ? t[0] : 0);
				y = inc2 + (t ? t[1] : 0);
				this.ab[AB_MINIWAVE] = [x, y];
				break;

			case 63:
				this.ab[AB_BAIL] = null;
				break;

			case 64:
				this.ab[AB_BSTHUNT] = [inc1, inc2];
				break;

			case 65:
				t = this.ab[AB_MINISURGE];
				x = inc1 + (t ? t[0] : 0); // chance
				y = inc2 + (t ? t[3] : 0); // level
				z = inc3 >> 2;
				this.ab[AB_MINISURGE] = [x, z, z + (inc4 >> 2), y];
				break;
			case 66:
				this.ab[AB_SAGE] = null;
				break;
			case 67:
				t = this.ab[AB_EXPLOSION];
				this.ab[AB_EXPLOSION] = [inc1 + (t ? t[0] : 0), inc2 >> 2, (inc2 + inc3) >> 2];
				break;
			case 68:
				this.ab[AB_COUNTER] = null;
				break;
			case 69:
				this.imu |= IMU_EXPLOSION;
				break;
			case 70:
				this.atkM2 = 1 + inc1 / 100;
				break;
			case 71:
				this.hpM2 = 1 + inc1 / 100;
				break;
			case 72:
				this.ab[AB_SHORTENED_CD] = [inc1];
				break;
			case 73:
				this.ab[AB_CAT_COMBO] = inc1;
				break;
		}
	}

	applyAllTalents(levels) {
		this._applyTalents(levels);
	}

	applySuperTalents(levels) {
		this._applyTalents(levels, 1);
	}

	applyTalents(levels) {
		this._applyTalents(levels, 0);
	}

	/**
	 * @param {integer[]} [levels] - level of each talent. Omit to set to all max.
	 * @param {integer} [type] - the type of talents to apply: 0 for talents;
	 *     1 for super talents; and undefined/null for any type.
	 */
	_applyTalents(levels, type = null) {
		levels ??= this.maxTalentLevels(type);
		const talents = this.talents;
		let j = 0;
		this.trait = this.trait | talents[0];
		for (let i = 1; i < 155 && talents[i]; i += 14) {
			if (type === null || type === talents[i + 13])
				this.applyTalent(talents.subarray(i, i + 14), levels[j++]);
		}
	}

	get critProb() {
		const p = super.critProb;
		return p ? p + this.env.combo_crit : 0;
	}

	get slowTime() {
		const t = super.slowTime;
		return ((this.trait & TRAIT_TREASURE) ? ~~(t * this.env.dur_t) : t) * (1 + this.env.combo_slow);
	}

	get stopTime() {
		const t = super.stopTime;
		return ((this.trait & TRAIT_TREASURE) ? ~~(t * this.env.dur_t) : t) * (1 + this.env.combo_stop);
	}

	get weakTime() {
		const t = super.weakTime;
		return ((this.trait & TRAIT_TREASURE) ? ~~(t * this.env.dur_t) : t) * (1 + this.env.combo_weak);
	}

	get curseTime() {
		const t = super.curseTime;
		return (this.trait & TRAIT_TREASURE) ? ~~(t * this.env.dur_t) : t;
	}

	get strengthenExtent() {
		const t = super.strengthenExtent;
		return t ? t + this.env.combo_strengthen : 0;
	}

	get barrierBreakProb() {
		return this.ab[AB_BREAK]?.[0] ?? 0;
	}

	get shieldBreakProb() {
		return this.ab[AB_SHIELDBREAK]?.[0] ?? 0;
	}

	get beastDodgeProb() {
		return this.ab[AB_BSTHUNT]?.[0] ?? 0;
	}

	get beastDodgeTime() {
		return this.ab[AB_BSTHUNT]?.[1] ?? 0;
	}

	__max_base_lv() {
		return this.base.maxBaseLv;
	}

	__max_plus_lv() {
		return this.base.maxPlusLv;
	}

	__formc() {
		return this.lvc + 1;
	}

	__maxformc() {
		return this.base.forms.length;
	}

	__rarity() {
		return this.base.rarity;
	}

	__orb_count() {
		return this.base.orbs ?? 0;
	}

	__hpagainst(traits) {
		return this.hpAgainst(traits);
	}

	__dpsagainst(traits) {
		return this.dpsAgainst(traits);
	}

	__evol4_require(x) {
		if (!this.base.evol4Req) return 0;
		x = x.toString();
		for (let r of this.base.evol4Req.split('|')) {
			r = r.split('!');
			if (r[1] == x)
				return parseInt(r[0]);
		}
		return 0;
	}

	__evol_require(x) {
		if (!this.base.evolReq) return 0;
		x = x.toString();
		for (let r of this.base.evolReq.split('|')) {
			r = r.split('!');
			if (r[1] == x)
				return parseInt(r[0]);
		}
		return 0;
	}

	__price() {
		return this.price;
	}

	__cost() {
		return this.price;
	}

	__cdf() {
		return this.cd;
	}

	__cd() {
		return this.cd / 30;
	}

	__break_prob() {
		return this.barrierBreakProb;
	}

	__shield_break_prob() {
		return this.shieldBreakProb;
	}

	__beast_prob() {
		return this.beastDodgeProb;
	}

	__beast_time() {
		return this.beastDodgeTime;
	}
}

class Enemy extends Unit {
	constructor(o, props = {}) {
		super();
		// make non-structured-cloneable by setting enumerable=false
		Object.defineProperties(this, {
			env: {value: props.env ?? catEnv, writable: true, configurable: true},
			info: {value: o, enumerable: true},
			hpM: {value: props.hpM ?? 1, writable: true, configurable: true, enumerable: true},
			atkM: {value: props.atkM ?? 1, writable: true, configurable: true, enumerable: true},
			stageM: {value: props.stageM ?? 1, writable: true, configurable: true, enumerable: true},
		});
	}

	get fandom() {
		return this.info.fandom;
	}

	get earn() {
		return round(this.info.earn * (1 + this.env.earn_r + this.env.earn_t), 2);
	}

	get star() {
		return this.info.star;
	}

	get icon() {
		return `/img/e/${this.id}/0.png`;
	}

	get animUrl() {
		const value = `/anim.html?id=${-(this.id + 1)}`;
		Object.defineProperty(this, 'animUrl', {value});
		return value;
	}

	get bcdbUrl() {
		const value = `https://battlecats-db.com/enemy/${(this.id + 2).toString().padStart(3, '0')}.html`;
		Object.defineProperty(this, 'bcdbUrl', {value});
		return value;
	}

	get fandomUrl() {
		const value = `https://battlecats.miraheze.org/wiki/${this.fandom}`;
		Object.defineProperty(this, 'fandomUrl', {value});
		return value;
	}

	get alienMag() {
		if (this.trait & TB_ALIEN)
			return (this.star === 1) ? this.env.alien_star_t : this.env.alien_t;

		if (this.star === 2)
			return this.env.god1_t;

		if (this.star === 3)
			return this.env.god2_t;

		if (this.star === 4)
			return this.env.god3_t;

		return undefined;
	}

	__cost() {
		return this.earn;
	}

	__price() {
		return this.earn;
	}

	* abilityDescriptions(layout) {
		const extra = {
			'star': this.info.pre1 ? '*' : '',
			'target': '',
		};

		for (const [k, v] of Object.entries(this.info.ab)) {
			const abNo = parseInt(k, 10);
			let params = v;

			switch (abNo) {
				case AB_SURVIVE:
					params = [v];
					break;

				case AB_STRENGTHEN:
					params = [v[0], 100 + v[1] + catEnv.combo_strengthen];
					break;

				case AB_CRIT:
					params = [v + catEnv.combo_crit || 0];
					break;

				case AB_SAVAGE:
					params = [v[0], 100 + v[1]];
					break;

				case AB_WAVE:
				case AB_MINIWAVE:
					params = [v[0], v[1], displayRange(267.5 + v[1] * 200)];
					break;

				case AB_SURGE:
				case AB_MINISURGE:
				case AB_DEATHSURGE:
					params = [v[0], v[3], displayRange(v[1]), displayRange(v[2]), numStrT(v[3] * 20)];
					break;

				case AB_STOP:
				case AB_SLOW:
				case AB_CURSE:
				case AB_IMUATK:
					params = [v[0], numStrT(v[1])];
					if (abNo !== AB_IMUATK)
						params.push(getCoverUnitStr(this, v[0], v[1]));
					break;

				case AB_WEAK:
					params = [v[0], numStrT(v[2]), getCoverUnitStr(this, v[0], v[2]), v[1]];
					break;

				case AB_EXPLOSION:
					params = [v[0], v[1], v[1] === v[2] ? '' : `~${v[2]}`];
					break;

				case AB_BURROW:
					params = [displayRange(v[1]), v[0] === -1 ? '無限' : `${numStr(v[0])} `];
					break;

				case AB_REVIVE:
					params = [numStrT(v[1]), v[2], v[0] === -1 ? '無限' : `${numStr(v[0])} `];
					break;

				case AB_WARP:
					params = [v[0], v[2] < 0 ? '前' : '後', displayRange(v[2]), numStrT(v[1])];
					break;

				case AB_BARRIER:
					params = [numStr(v[0])];
					break;

				case AB_KB:
					params = [v[0], displayRange(165), numStrT(12)];
					break;
			}
			let entry = units_scheme.abilities.descriptions[abNo];
			let template;
			if (entry.length === 1) {
				template = entry[0];
			} else {
				template = entry[layout - 1];
			}
			yield {
				abNo,
				text: formatTemplate(template, params, extra),
			};
		}
	}
}

class Cat {
	constructor(o) {
		this.i = o.i;
		this.info = o.info;
		this.forms = o.forms.map(form => {
			return new CatForm({base: this, info: form});
		});

		// parse data for easier future usage
		if (this.info.talents)
			this.info.talents = new Int16Array(this.info.talents.split('|'));
	}

	get id() {
		return this.i;
	}

	get rarity() {
		return this.info.rarity;
	}

	get ver() {
		return this.info.ver;
	}

	get obtn() {
		return this.info.obtn;
	}

	get evol() {
		return this.info.evol;
	}

	get obtnStage() {
		return this.info.obtnStage;
	}

	get evolStage() {
		return this.info.evolStage;
	}

	get evolReq() {
		return this.info.evolReq;
	}

	get evol4Req() {
		return this.info.evol4Req;
	}

	get evolDesc() {
		return this.info.evolDesc;
	}

	get evol4Desc() {
		return this.info.evol4Desc;
	}

	get orbs() {
		return this.info.orbs;
	}

	get eid() {
		return this.info.eid;
	}

	get maxBaseLv() {
		return this.info.maxBaseLv;
	}

	get maxPlusLv() {
		return this.info.maxPlusLv;
	}

	get collab() {
		return this.info.collab;
	}

	get maxLevel() {
		return this.maxBaseLv + this.maxPlusLv;
	}

	get lvCurve() {
		const value = units_scheme.levelcurves[this.info.lvCurve];
		Object.defineProperty(this, 'lvCurve', {value});
		return value;
	}

	getLevelMulti(level) {
		let c, multi = 0.8;
		let n = 0;
		for (c of this.lvCurve) {
			if (level <= n) break;
			multi += Math.min(level - n, 10) * (c / 100), n += 10;
		}
		return multi;
	}

	get xpCurve() {
		const s = this.info.xpCurve;
		const value = Array.isArray(s) ? s : units_scheme.xp_curves[s];
		Object.defineProperty(this, 'xpCurve', {value});
		return value;
	}

	getXpCost(level) {
		if (level === 0) { return 0; }
		const curve = this.xpCurve;
		const mul = units_scheme.xp_multipliers;
		return mul[~~(level / 10)] * curve[level % 10];
	}

	get talents() {
		return this.info.talents;
	}

	get animUrl() {
		const value = `/anim.html?id=${this.id}`;
		Object.defineProperty(this, 'animUrl', {value});
		return value;
	}

	get bcdbUrl() {
		const value = `https://battlecats-db.com/unit/${(this.id + 1).toString().padStart(3, '0')}.html`;
		Object.defineProperty(this, 'bcdbUrl', {value});
		return value;
	}

	get udpUrl() {
		const value = `https://thanksfeanor.pythonanywhere.com/UDP/${this.id.toString().padStart(3, '0')}`;
		Object.defineProperty(this, 'udpUrl', {value});
		return value;
	}

	get fandomUrl() {
		const value = `https://battlecats.miraheze.org/wiki/${this.info.fandom}`;
		Object.defineProperty(this, 'fandomUrl', {value});
		return value;
	}
}

class CatIdb extends AutoIdb {
	static storeName = 'cats';
	static src = '/cat.json';
}

async function loadCat(id) {
	const db = await CatIdb.open();
	try {
		const cat = db._data ? db._data[id] : await CatIdb.get(db, id);
		return new Cat(cat);
	} finally {
		db.close();
	}
}

async function loadAllCats() {
	const db = await CatIdb.open();
	try {
		const cats = db._data || await CatIdb.getAll(db);
		return cats.map(e => new Cat(e));
	} finally {
		db.close();
	}
}

class EnemyIdb extends AutoIdb {
	static storeName = 'enemy';
	static src = '/enemy.json';
}

async function loadEnemy(id) {
	const db = await EnemyIdb.open();
	try {
		const enemy = db._data ? db._data[id] : await EnemyIdb.get(db, id);
		return new Enemy(enemy);
	} finally {
		db.close();
	}
}

async function loadAllEnemies() {
	const db = await EnemyIdb.open();
	try {
		const enemies = db._data || await EnemyIdb.getAll(db);
		return enemies.map(e => new Enemy(e));
	} finally {
		db.close();
	}
}

function getAbilityShortNames(abs) {
	return abs.map(x => units_scheme.abilities.short_names[x]);
}

function formatAtk(atks) {
	return atks.map(x => numStr(floor(x))).join('/');
}

function formatAtk2(atks, attackF) {
	return atks.map(x => numStr(floor(floor(x) / attackF))).join('/');
}

function formatDPS(atks, attackF) {
	return numStr(floor(30 * atks.reduce((rv, x) => rv + floor(x), 0) / attackF));
}

function updateAtkBaha({form, Cs, parent, dpsMode = false, plus = false, showTrait = true}) {
	const plus_s = plus ? '+' : '';
	const fmt = dpsMode ? formatDPS : formatAtk2;
	const mode = dpsMode ? 'expected' : 'max';
	let attackF = dpsMode ? form.attackF : 1;
	if (plus)
		attackF *= 5;

	parent.textContent = '';
	const firstLine = plus_s + fmt(
		catEnv._orbs.atk ? form.gettatks({traits: TRAIT_ALL, filter: [], mode, metal: false}) : form.getatks(),
		attackF,
	);
	parent.append(firstLine);
	let maxLen = firstLine.length;

	if (plus)
		return maxLen;

	parent.appendChild(document.createElement('br'));

	for (const line of Cs) {
		const filter = new Set(line);
		// exclude impossible combinations
		if (
			(filter.has(AB_EKILL) || filter.has(AB_WKILL)) &&
			(filter.has(AB_GOOD) || filter.has(AB_MASSIVE) || filter.has(AB_MASSIVES)
			|| filter.has(AB_BSTHUNT) || filter.has(AB_BAIL) || filter.has(AB_SAGE))
		)
			continue;

		const count = filter.has(AB_BSTHUNT) + filter.has(AB_BAIL) + filter.has(AB_SAGE) + filter.has(AB_KAIJIN);
		if (count > 1)
			continue;

		let traits = filter.has(AB_ATKBASE) ? 0 : (TRAIT_ALL ^ TB_INFN);
		let atks = fmt(form.gettatks({
			traits,
			filter,
			mode,
			metal: false,
		}), attackF);
		let s = `${getAbilityShortNames(line).join('・')}:${plus_s}${atks}`;

		if (form.trait & TRAIT_TREASURE && form.trait & TRAIT_NO_TREASURE) {
			let atksNoTrea = fmt(form.gettatks({
				traits: TRAIT_NO_TREASURE,
				filter,
				mode,
				metal: false,
			}), attackF);

			if (atks !== atksNoTrea)
				s += showTrait ?
					`（${form.getTraitShortNames(TRAIT_TREASURE)}）/${plus_s}${atksNoTrea}（${form.getTraitShortNames(TRAIT_NO_TREASURE)}）` :
					`（${atksNoTrea}）`;
		}
		maxLen = Math.max(s.length, maxLen);
		parent.append(s);
		parent.appendChild(document.createElement('br'));
	}

	return maxLen;
}

function updateHpBaha({form, Cs, parent, KB = 1, plus = false, showTrait = true}) {
	const plus_s = plus ? '+' : '';

	parent.textContent = '';
	const firstLine = plus_s + numStr(floor((catEnv._orbs.hp ? form.getthp({filter: []}) : form.hp) / KB));
	parent.append(firstLine);
	let maxLen = firstLine.length;

	if (plus)
		return maxLen;

	parent.appendChild(document.createElement('br'));

	for (const line of Cs) {
		const filter = new Set(line);
		// exclude impossible combinations
		if (
			(filter.has(AB_EKILL) || filter.has(AB_WKILL)) &&
			(filter.has(AB_GOOD) || filter.has(AB_RESIST) || filter.has(AB_RESISTS)
			|| filter.has(AB_BSTHUNT) || filter.has(AB_BAIL) || filter.has(AB_SAGE))
		)
			continue;

		const count = filter.has(AB_BSTHUNT) + filter.has(AB_BAIL) + filter.has(AB_SAGE) + filter.has(AB_KAIJIN);
		if (count > 1)
			continue;

		if (count && (filter.has(AB_IMUATK) || filter.has(AB_WEAK))) {
			if (!(filter.has(AB_GOOD) | filter.has(AB_RESIST) || filter.has(AB_RESISTS))) {
				if (Object.hasOwn(form.ab, AB_GOOD) || Object.hasOwn(form.ab, AB_RESIST) || Object.hasOwn(form.ab, AB_RESISTS)) {
					continue;
				}
			}
		}


		let hp = numStr(floor(form.getthp({filter})) / KB);
		let s = `${getAbilityShortNames(line).join('・')}:${plus_s}${hp}`;

		if (form.trait & TRAIT_TREASURE && form.trait & TRAIT_NO_TREASURE) {
			let hpNoTrea = numStr(floor(form.getthp({filter, traits: TRAIT_NO_TREASURE})) / KB);

			if (hp !== hpNoTrea)
				s += showTrait ?
					`（${form.getTraitShortNames(TRAIT_TREASURE)}）/${plus_s}${hpNoTrea}（${form.getTraitShortNames(TRAIT_NO_TREASURE)}）` :
					`（${hpNoTrea}）`;
		}
		maxLen = Math.max(s.length, maxLen);
		parent.append(s);
		parent.appendChild(document.createElement('br'));
	}

	return maxLen;
}

function updateHp(form, filter, W) {
	let old_hp;
	let traits = TRAIT_ALL;

	for (let first = true; ;first = false) {
		const hp = numStr(floor(form.getthp({
			traits,
			filter,
		})));

		if (first) {
			W.textContent = hp;
			if (!(form.trait & TRAIT_TREASURE && form.trait & TRAIT_NO_TREASURE))
				return;
		} else {
			if (hp === old_hp)
				return;
			W.appendChild(document.createElement('br'));
			const span = document.createElement('span');
			span.style.fontSize = 'smaller';
			span.textContent = hp;
			W.appendChild(span);
			return;
		}

		traits = TRAIT_NO_TREASURE;
		old_hp = hp;
	}
}

function updateAtk(form, filter, W1, W2) {
	let old_atks;
	let traits = filter.has(AB_ATKBASE) ? 0 : (TRAIT_ALL ^ TB_INFN);

	W1.textContent = W2.textContent = '';

	for (let first = true; ;first = false) {
		const atks = formatAtk(form.gettatks({
			traits,
			filter,
			mode: 'max',
			metal: false,
		}));
		const dps = formatDPS(form.gettatks({
			traits,
			filter,
			mode: 'expected',
			metal: false,
		}), form.attackF);

		if (first) {
			W1.append(atks);
			W2.append(dps);
			if (!(form.trait & TRAIT_TREASURE && form.trait & TRAIT_NO_TREASURE))
				return;
		} else {
			if (atks === old_atks)
				return;
			W1.appendChild(document.createElement('br'));
			W2.appendChild(document.createElement('br'));
			let span = document.createElement('span');
			span.style.fontSize = 'smaller';
			span.textContent = atks;
			W1.appendChild(span);
			span = document.createElement('span');
			span.style.fontSize = 'smaller';
			span.textContent = dps;
			W2.appendChild(span);
			return;
		}

		traits = TRAIT_NO_TREASURE;
		old_atks = atks;
	}
}

const catEnv = new CatEnv({
	treasures: config.getTreasures(),
});

export {
	ATK_SINGLE,
	ATK_RANGE,
	ATK_LD,
	ATK_OMNI,
	ATK_KB_REVENGE,

	TB_RED,
	TB_FLOAT,
	TB_BLACK,
	TB_METAL,
	TB_ANGEL,
	TB_ALIEN,
	TB_ZOMBIE,
	TB_RELIC,
	TB_WHITE,
	TB_EVA,
	TB_WITCH,
	TB_DEMON,
	TB_INFN,
	TB_BEAST,
	TB_BARON,
	TB_SAGE,
	TB_KAIJIN,
	TB_LAST,
	TRAIT_ALL,
	TRAIT_NO_TREASURE,
	TRAIT_TREASURE,

	AB_STRENGTHEN,
	AB_SURVIVE,
	AB_ATKBASE,
	AB_CRIT,
	AB_ZKILL,
	AB_CKILL,
	AB_BREAK,
	AB_SHIELDBREAK,
	AB_SAVAGE,
	AB_BOUNTY,
	AB_METALIC,
	AB_MINIWAVE,
	AB_WAVE,
	AB_MINISURGE,
	AB_SURGE,
	AB_WAVES,
	AB_BAIL,
	AB_BSTHUNT,
	AB_WKILL,
	AB_EKILL,
	AB_WEAK,
	AB_STOP,
	AB_SLOW,
	AB_ONLY,
	AB_GOOD,
	AB_RESIST,
	AB_RESISTS,
	AB_MASSIVE,
	AB_MASSIVES,
	AB_KB,
	AB_WARP,
	AB_IMUATK,
	AB_CURSE,
	AB_BURROW,
	AB_REVIVE,
	AB_POIATK,
	AB_SUICIDE,
	AB_BARRIER,
	AB_DSHIELD,
	AB_COUNTER,
	AB_DEATHSURGE,
	AB_SAGE,
	AB_SUMMON,
	AB_MK,
	AB_EXPLOSION,
	AB_KAIJIN,
	AB_DRAIN,
	AB_SHORTENED_CD,

	RES_WEAK,
	RES_STOP,
	RES_SLOW,
	RES_KB,
	RES_WAVE,
	RES_SURGE,
	RES_CURSE,
	RES_TOXIC,
	RES_WARP,

	IMU_WAVE,
	IMU_STOP,
	IMU_SLOW,
	IMU_KB,
	IMU_SURGE,
	IMU_WEAK,
	IMU_WARP,
	IMU_CURSE,
	IMU_TOXIC,
	IMU_BOSSWAVE,
	IMU_EXPLOSION,

	units_scheme,
	catEnv,

	CatEnv,
	Cat,
	CatForm,
	Enemy,

	CatIdb,
	EnemyIdb,
	loadCat,
	loadAllCats,
	loadEnemy,
	loadAllEnemies,

	updateHpBaha,
	updateAtkBaha,
	updateHp,
	updateAtk,

	EFFECTS,
	ATK_MULTI_AB,
	HP_MULTI_AB,
	MULTI_AB,
};
