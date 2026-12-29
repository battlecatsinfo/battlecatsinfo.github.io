import {assert} from './lib/chai.js';
import {TextSearcher, stagePageHref} from '../search.mjs';

describe('search.mjs', function () {

	describe('TextSearcher()', function () {

		describe('#search()', function () {

			context('basic', function () {
				const options = {withDetails: true};
				const objects = [
					{
						name: '貓',
						jpName: 'ねこ',
						enName: 'Cat',
						krName: '고양이',
					},
					{
						name: '狗',
						jpName: 'ワンこ',
						enName: 'Dog',
						krName: '강아지',
					},
				];

				it('should hit query on zh-tw related field', function () {
					var searcher = new TextSearcher('貓', options);
					assert.deepEqual(searcher.search(objects[0]), {value: '貓', key: '貓'});
					assert.isNull(searcher.search(objects[1]));

					var searcher = new TextSearcher('狗', options);
					assert.isNull(searcher.search(objects[0]));
					assert.deepEqual(searcher.search(objects[1]), {value: '狗', key: '狗'});
				});

				it('should hit query on ja related field', function () {
					var searcher = new TextSearcher('ねこ', options);
					assert.deepEqual(searcher.search(objects[0]), {value: 'ねこ', key: 'ねこ'});
					assert.isNull(searcher.search(objects[1]));

					var searcher = new TextSearcher('ワンこ', options);
					assert.isNull(searcher.search(objects[0]));
					assert.deepEqual(searcher.search(objects[1]), {value: 'ワンこ', key: 'ワンこ'});
				});

				it('should hit query on en and kr related fields', function () {
					var searcher = new TextSearcher('cat', options);
					assert.deepEqual(searcher.search(objects[0]), {value: 'Cat', key: 'Cat'});
					assert.isNull(searcher.search(objects[1]));

					var searcher = new TextSearcher('강아지', options);
					assert.isNull(searcher.search(objects[0]));
					assert.deepEqual(searcher.search(objects[1]), {value: '강아지', key: '강아지'});
				});

				it('should ignore case', function () {
					const object = {
						name: '貓cat',
						jpName: 'ねこcat',
					};

					var searcher = new TextSearcher('貓cat', options);
					assert.deepEqual(searcher.search(object), {value: '貓cat', key: '貓cat'});

					var searcher = new TextSearcher('貓Cat', options);
					assert.deepEqual(searcher.search(object), {value: '貓cat', key: '貓cat'});

					var searcher = new TextSearcher('貓CAT', options);
					assert.deepEqual(searcher.search(object), {value: '貓cat', key: '貓cat'});

					var searcher = new TextSearcher('ねこcat', options);
					assert.deepEqual(searcher.search(object), {value: 'ねこcat', key: 'ねこcat'});

					var searcher = new TextSearcher('ねこCat', options);
					assert.deepEqual(searcher.search(object), {value: 'ねこcat', key: 'ねこcat'});

					var searcher = new TextSearcher('ねこCAT', options);
					assert.deepEqual(searcher.search(object), {value: 'ねこcat', key: 'ねこcat'});
				});

				it('should trim leading and trailing whitespace', function () {
					var searcher = new TextSearcher('  貓  ', options);
					assert.deepEqual(searcher.search(objects[0]), {value: '貓', key: '貓'});

					var searcher = new TextSearcher('\tねこ\n', options);
					assert.deepEqual(searcher.search(objects[0]), {value: 'ねこ', key: 'ねこ'});

					var searcher = new TextSearcher('  a b  ', options);
					assert.deepEqual(searcher.search({name: 'a b'}), {value: 'a b', key: 'a b'});
					assert.isNull(searcher.search({name: 'ab'}));
				});

				it('should never hit query on missing fields', function () {
					var searcher = new TextSearcher('', options);
					assert.isNull(searcher.search({}));
				});

				it('should search specified fields', function () {
					const object = {
						name: '貓',
						en: 'Cat',
					};
					var searcher = new TextSearcher('cat', {fields: ['en'], withDetails: true});
					assert.deepEqual(searcher.search(object), {value: 'Cat', key: 'Cat'});

					var searcher = new TextSearcher('貓', {fields: ['en'], withDetails: true});
					assert.isNull(searcher.search(object));
				});

			});

			context('withDetails', function () {
				const object = {
					name: '貓',
				};

				it('should return true/false when withDetails is falsy (default)', function () {
					var searcher = new TextSearcher('貓');
					assert.strictEqual(searcher.search(object), true);

					var searcher = new TextSearcher('鼠');
					assert.strictEqual(searcher.search(object), false);

					var searcher = new TextSearcher('貓', {withDetails: false});
					assert.strictEqual(searcher.search(object), true);

					var searcher = new TextSearcher('鼠', {withDetails: false});
					assert.strictEqual(searcher.search(object), false);
				});

				it('should return hit details or null when withDetails is truthy', function () {
					var searcher = new TextSearcher('貓', {withDetails: true});
					assert.deepEqual(searcher.search(object), {value: '貓', key: '貓'});

					var searcher = new TextSearcher('鼠', {withDetails: true});
					assert.isNull(searcher.search(object));
				});

			});

			context('hansCrossSearch', function () {
				const object = {
					name: '薑母貓',
					jpName: '乾姜猫',
				};

				it('should not hit tw variants when hansCrossSearch is falsy', function () {
					const options = {withDetails: true, hansCrossSearch: false};

					var searcher = new TextSearcher('薑母貓', options);
					assert.deepEqual(searcher.search(object), {value: '薑母貓', key: '薑母貓'});

					var searcher = new TextSearcher('姜母猫', options);
					assert.isNull(searcher.search(object));

					var searcher = new TextSearcher('姜母貓', options);
					assert.isNull(searcher.search(object));

					var searcher = new TextSearcher('薑母猫', options);
					assert.isNull(searcher.search(object));

					var searcher = new TextSearcher('乾姜猫', options);
					assert.deepEqual(searcher.search(object), {value: '乾姜猫', key: '乾姜猫'});

					var searcher = new TextSearcher('干姜猫', options);
					assert.isNull(searcher.search(object));
				});

				it('should hit tw variants when hansCrossSearch is truthy', function () {
					const options = {withDetails: true, hansCrossSearch: true};

					var searcher = new TextSearcher('薑母貓', options);
					assert.deepEqual(searcher.search(object), {value: '薑母貓', key: '薑母貓'});

					var searcher = new TextSearcher('姜母猫', options);
					assert.deepEqual(searcher.search(object), {value: '薑母貓', key: '薑母貓'});

					var searcher = new TextSearcher('姜母貓', options);
					assert.deepEqual(searcher.search(object), {value: '薑母貓', key: '薑母貓'});

					var searcher = new TextSearcher('薑母猫', options);
					assert.deepEqual(searcher.search(object), {value: '薑母貓', key: '薑母貓'});

					var searcher = new TextSearcher('乾姜猫', options);
					assert.deepEqual(searcher.search(object), {value: '乾姜猫', key: '乾姜猫'});

					var searcher = new TextSearcher('干姜猫', options);
					assert.deepEqual(searcher.search(object), {value: '乾姜猫', key: '乾姜猫'});
				});

				it('should not hit unrelated variants', function () {
					const options = {withDetails: true, hansCrossSearch: true};

					var searcher = new TextSearcher('乾', options);
					assert.deepEqual(searcher.search({name: '乾'}), {value: '乾', key: '乾'});
					assert.isNull(searcher.search({name: '干'}));
					assert.isNull(searcher.search({name: '幹'}));
				});

				it('should hit correctly for a text with Unicode surrogates', function () {
					const options = {withDetails: true, hansCrossSearch: true};

					var searcher = new TextSearcher('𫵷', options);
					assert.deepEqual(searcher.search({name: 'AB㠣CD'}), {value: 'AB㠣CD', key: '㠣'});

					var searcher = new TextSearcher('C', options);
					assert.deepEqual(searcher.search({name: 'AB㠣CD'}), {value: 'AB㠣CD', key: 'C'});

					var searcher = new TextSearcher('𫵷', options);
					assert.deepEqual(searcher.search({name: 'AB𫵷CD'}), {value: 'AB𫵷CD', key: '𫵷'});

					var searcher = new TextSearcher('C', options);
					assert.deepEqual(searcher.search({name: 'AB𫵷CD'}), {value: 'AB𫵷CD', key: 'C'});
				});

			});

		});

		describe('stagePageHref()', function () {

			it('should link map results with category and map index', function () {
				for (const [id, expected] of [
					[0, '/stage.html?s=0-0'],
					[1305, '/stage.html?s=1-305'],
					[9000, '/stage.html?s=9-0'],
				]) {
					const url = stagePageHref({id}, true);
					assert.instanceOf(url, URL);
					assert.strictEqual(url.href, new URL(expected, location.href).href);
				}
			});

			it('should link stage results with category, map and stage index', function () {
				for (const [id, expected] of [
					[0, '/stage.html?s=0-0-0'],
					[1305000, '/stage.html?s=1-305-0'],
				]) {
					const url = stagePageHref({id}, false);
					assert.instanceOf(url, URL);
					assert.strictEqual(url.href, new URL(expected, location.href).href);
				}
			});

		});

		describe('#highlight()', function () {

			function toHtml(frag) {
				assert.instanceOf(frag, DocumentFragment);
				const div = document.createElement('div');
				div.append(frag);
				return div.innerHTML;
			}

			context('basic', function () {
				it('should wrap matched substrings with default span tag', function () {
					var searcher = new TextSearcher('貓');
					assert.strictEqual(toHtml(searcher.highlight('小貓與大貓')), '小<span>貓</span>與大<span>貓</span>');

					var searcher = new TextSearcher('貓咪');
					assert.strictEqual(toHtml(searcher.highlight('小貓咪和大貓咪')), '小<span>貓咪</span>和大<span>貓咪</span>');

					var searcher = new TextSearcher('狗');
					assert.strictEqual(toHtml(searcher.highlight('小貓咪')), '小貓咪');
				});

				it('should support custom tag', function () {
					var searcher = new TextSearcher('貓咪');
					assert.strictEqual(toHtml(searcher.highlight('小貓咪', 'mark')), '小<mark>貓咪</mark>');
				});

				it('should preserve special replacement characters like $', function () {
					var searcher = new TextSearcher('$&');
					assert.strictEqual(toHtml(searcher.highlight('a$&b')), 'a<span>$&amp;</span>b');
				});

				it('should escape HTML special characters safely', function () {
					var searcher = new TextSearcher('<script>');
					assert.strictEqual(toHtml(searcher.highlight('a<script>b')), 'a<span>&lt;script&gt;</span>b');

					var searcher = new TextSearcher('b');
					assert.strictEqual(toHtml(searcher.highlight('<b>a & b</b>')), '&lt;<span>b</span>&gt;a &amp; <span>b</span>&lt;/<span>b</span>&gt;');
				});

				it('should work consistently after search()', function () {
					var searcher = new TextSearcher('貓');
					assert.strictEqual(searcher.search({name: '小貓與大貓'}), true);
					assert.strictEqual(toHtml(searcher.highlight('小貓與大貓')), '小<span>貓</span>與大<span>貓</span>');
				});

				it('should not highlight when query is empty', function () {
					var searcher = new TextSearcher('');
					assert.strictEqual(toHtml(searcher.highlight('小貓咪')), '小貓咪');
					assert.strictEqual(toHtml(searcher.highlight('<b>小貓咪</b>')), '&lt;b&gt;小貓咪&lt;/b&gt;');
					assert.strictEqual(toHtml(searcher.highlight('')), '');

					var searcher = new TextSearcher('   ');
					assert.strictEqual(toHtml(searcher.highlight('小貓咪')), '小貓咪');

					var searcher = new TextSearcher(null);
					assert.strictEqual(toHtml(searcher.highlight('小貓咪')), '小貓咪');

					var searcher = new TextSearcher(undefined);
					assert.strictEqual(toHtml(searcher.highlight('小貓咪')), '小貓咪');

					var searcher = new TextSearcher('(?:)');
					assert.strictEqual(toHtml(searcher.highlight('a(?:)b')), 'a<span>(?:)</span>b');
				});

				it('should trim leading and trailing whitespace', function () {
					var searcher = new TextSearcher('  貓  ');
					assert.strictEqual(toHtml(searcher.highlight('小貓與大貓')), '小<span>貓</span>與大<span>貓</span>');
				});

				it('should ignore case', function () {
					var searcher = new TextSearcher('cat');
					assert.strictEqual(toHtml(searcher.highlight('Cat CAT cat')), '<span>Cat</span> <span>CAT</span> <span>cat</span>');
				});

			});

			context('hansCrossSearch', function () {
				it('should not highlight tw variants when hansCrossSearch is falsy', function () {
					const options = {hansCrossSearch: false};

					var searcher = new TextSearcher('干', options);
					assert.strictEqual(toHtml(searcher.highlight('乾豆干')), '乾豆<span>干</span>');

					var searcher = new TextSearcher('姜母猫', options);
					assert.strictEqual(toHtml(searcher.highlight('薑母貓')), '薑母貓');
				});

				it('should highlight all matched tw variants when hansCrossSearch is truthy', function () {
					const options = {hansCrossSearch: true};

					var searcher = new TextSearcher('干', options);
					assert.strictEqual(toHtml(searcher.highlight('乾豆干')), '<span>乾</span>豆<span>干</span>');

					var searcher = new TextSearcher('姜母猫', options);
					assert.strictEqual(toHtml(searcher.highlight('好吃的薑母貓')), '好吃的<span>薑母貓</span>');
				});

				it('should highlight correctly for a text with Unicode surrogates', function () {
					const options = {hansCrossSearch: true};

					var searcher = new TextSearcher('𫵷', options);
					assert.strictEqual(toHtml(searcher.highlight('AB㠣CD𫵷EF')), 'AB<span>㠣</span>CD<span>𫵷</span>EF');
				});

			});

		});

	});

});
