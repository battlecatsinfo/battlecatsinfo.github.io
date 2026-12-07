import {assert} from './lib/chai.js';
import {TextSearcher, searchFields, parseIdQuery, matchesIdOrSearch, matchesCat} from '../search.mjs';

describe('search.mjs', function () {

	describe('TextSearcher()', function () {

		describe('#search()', function () {

			context('basic', function () {
				const options = {withDetails: true};
				const objects = [
					{
						name: '貓',
						jpName: 'ねこ',
					},
					{
						name: '狗',
						jpName: 'ワンこ',
					},
				];

				it('should hit query on zh-tw related field', function () {
					var searcher = new TextSearcher('貓', options);
					assert.deepEqual(searcher.search(objects[0]), {value: '貓', key: '貓', field: 'name'});
					assert.isNull(searcher.search(objects[1]));

					var searcher = new TextSearcher('狗', options);
					assert.isNull(searcher.search(objects[0]));
					assert.deepEqual(searcher.search(objects[1]), {value: '狗', key: '狗', field: 'name'});
				});

				it('should hit query on ja related field', function () {
					var searcher = new TextSearcher('ねこ', options);
					assert.deepEqual(searcher.search(objects[0]), {value: 'ねこ', key: 'ねこ', field: 'jpName'});
					assert.isNull(searcher.search(objects[1]));

					var searcher = new TextSearcher('ワンこ', options);
					assert.isNull(searcher.search(objects[0]));
					assert.deepEqual(searcher.search(objects[1]), {value: 'ワンこ', key: 'ワンこ', field: 'jpName'});
				});

				it('should never hit query on missing fields', function () {
					var searcher = new TextSearcher('', options);
					assert.isNull(searcher.search({}));
				});

			});

			context('matchCase', function () {
				const object = {
					name: '貓cat',
					jpName: 'ねこcat',
				};

				it('should ignore case when matchCase options is falsy (default)', function () {
					const options = {withDetails: true};

					var searcher = new TextSearcher('貓cat', options);
					assert.deepEqual(searcher.search(object), {value: '貓cat', key: '貓cat', field: 'name'});

					var searcher = new TextSearcher('貓Cat', options);
					assert.deepEqual(searcher.search(object), {value: '貓cat', key: '貓cat', field: 'name'});

					var searcher = new TextSearcher('貓CAT', options);
					assert.deepEqual(searcher.search(object), {value: '貓cat', key: '貓cat', field: 'name'});

					var searcher = new TextSearcher('ねこcat', options);
					assert.deepEqual(searcher.search(object), {value: 'ねこcat', key: 'ねこcat', field: 'jpName'});

					var searcher = new TextSearcher('ねこCat', options);
					assert.deepEqual(searcher.search(object), {value: 'ねこcat', key: 'ねこcat', field: 'jpName'});

					var searcher = new TextSearcher('ねこCAT', options);
					assert.deepEqual(searcher.search(object), {value: 'ねこcat', key: 'ねこcat', field: 'jpName'});
				});

				it('should check case when matchCase options is truthy', function () {
					const options = {withDetails: true, matchCase: true};

					var searcher = new TextSearcher('貓cat', options);
					assert.deepEqual(searcher.search(object), {value: '貓cat', key: '貓cat', field: 'name'});

					var searcher = new TextSearcher('貓Cat', options);
					assert.isNull(searcher.search(object));

					var searcher = new TextSearcher('貓CAT', options);
					assert.isNull(searcher.search(object));

					var searcher = new TextSearcher('ねこcat', options);
					assert.deepEqual(searcher.search(object), {value: 'ねこcat', key: 'ねこcat', field: 'jpName'});

					var searcher = new TextSearcher('ねこCat', options);
					assert.isNull(searcher.search(object));

					var searcher = new TextSearcher('ねこCAT', options);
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

				it('should support string fields, arrays, and null values', function () {
					const searcher = new TextSearcher('English', {
						fields: ['enName'],
						withDetails: true,
					});
					assert.deepEqual(searcher.search({enName: [null, 'English name']}), {
						value: 'English name',
						key: 'English',
						field: 'enName',
					});
					assert.deepEqual(
						new TextSearcher('English', {
							fields: [['enName', 'en']],
							withDetails: true,
						}).search({enName: 'English name'}),
						{value: 'English name', key: 'English', field: 'enName'},
					);
					assert.isNull(searcher.search({enName: null}));
					assert.isFalse(new TextSearcher('nu', {fields: ['name']}).search({name: null}));
				});

				it('should return hit details or null when withDetails is truthy', function () {
					var searcher = new TextSearcher('貓', {withDetails: true});
					assert.deepEqual(searcher.search(object), {value: '貓', key: '貓', field: 'name'});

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
					assert.deepEqual(searcher.search(object), {value: '薑母貓', key: '薑母貓', field: 'name'});

					var searcher = new TextSearcher('姜母猫', options);
					assert.isNull(searcher.search(object));

					var searcher = new TextSearcher('姜母貓', options);
					assert.isNull(searcher.search(object));

					var searcher = new TextSearcher('薑母猫', options);
					assert.isNull(searcher.search(object));

					var searcher = new TextSearcher('乾姜猫', options);
					assert.deepEqual(searcher.search(object), {value: '乾姜猫', key: '乾姜猫', field: 'jpName'});

					var searcher = new TextSearcher('干姜猫', options);
					assert.isNull(searcher.search(object));
				});

				it('should hit tw variants when hansCrossSearch is truthy', function () {
					const options = {withDetails: true, hansCrossSearch: true};

					var searcher = new TextSearcher('薑母貓', options);
					assert.deepEqual(searcher.search(object), {value: '薑母貓', key: '薑母貓', field: 'name'});

					var searcher = new TextSearcher('姜母猫', options);
					assert.deepEqual(searcher.search(object), {value: '薑母貓', key: '薑母貓', field: 'name'});

					var searcher = new TextSearcher('姜母貓', options);
					assert.deepEqual(searcher.search(object), {value: '薑母貓', key: '薑母貓', field: 'name'});

					var searcher = new TextSearcher('薑母猫', options);
					assert.deepEqual(searcher.search(object), {value: '薑母貓', key: '薑母貓', field: 'name'});

					var searcher = new TextSearcher('乾姜猫', options);
					assert.deepEqual(searcher.search(object), {value: '乾姜猫', key: '乾姜猫', field: 'jpName'});

					var searcher = new TextSearcher('干姜猫', options);
					assert.deepEqual(searcher.search(object), {value: '乾姜猫', key: '乾姜猫', field: 'jpName'});
				});

				it('should not hit unrelated variants', function () {
					const options = {withDetails: true, hansCrossSearch: true};

					var searcher = new TextSearcher('乾', options);
					assert.deepEqual(searcher.search({name: '乾'}), {value: '乾', key: '乾', field: 'name'});
					assert.isNull(searcher.search({name: '干'}));
					assert.isNull(searcher.search({name: '幹'}));
				});

				it('should hit correctly for a text with Unicode surrogates', function () {
					const options = {withDetails: true, hansCrossSearch: true};

					var searcher = new TextSearcher('𫵷', options);
					assert.deepEqual(searcher.search({name: 'AB㠣CD'}), {value: 'AB㠣CD', key: '㠣', field: 'name'});

					var searcher = new TextSearcher('C', options);
					assert.deepEqual(searcher.search({name: 'AB㠣CD'}), {value: 'AB㠣CD', key: 'C', field: 'name'});

					var searcher = new TextSearcher('𫵷', options);
					assert.deepEqual(searcher.search({name: 'AB𫵷CD'}), {value: 'AB𫵷CD', key: '𫵷', field: 'name'});

					var searcher = new TextSearcher('C', options);
					assert.deepEqual(searcher.search({name: 'AB𫵷CD'}), {value: 'AB𫵷CD', key: 'C', field: 'name'});
				});

			});

		});

		describe('#highlight()', function () {
			it('should preserve the full matching text including surrogate pairs', function () {
				assert.strictEqual(new TextSearcher('地動').highlight('天搖地動'), '天搖<span>地動</span>');
				assert.strictEqual(new TextSearcher('𫵷').highlight('AB𫵷CD'), 'AB<span>𫵷</span>CD');
			});

			it('should escape HTML in matched and unmatched text', function () {
				assert.strictEqual(
					new TextSearcher('<(@0@)>').highlight("Let's GOOO! <(@0@)> &"),
					"Let's GOOO! <span>&lt;(@0@)&gt;</span> &amp;",
				);
			});

			it('should reset matching state after search()', function () {
				const searcher = new TextSearcher('find', {withDetails: true});
				searcher.search({name: 'please find this'});
				assert.strictEqual(searcher.highlight('find this'), '<span>find</span> this');
			});
		});

		describe('shared search helpers', function () {
			it('should expose four-language entity presets', function () {
				assert.includeMembers(searchFields.cat, ['enName', 'krName']);
				assert.includeMembers(searchFields.enemy, ['fandom', 'enName', 'krName']);
				assert.includeMembers(searchFields.stage, ['enName', 'krName']);
				assert.isTrue(new TextSearcher('doge', {fields: searchFields.enemy}).search({enName: 'Doge'}));
			});

			it('should parse numeric IDs and match entities without duplicates', function () {
				assert.strictEqual(parseIdQuery('0042'), 42);
				assert.isNull(parseIdQuery('42 cats'));
				const searcher = new TextSearcher('42');
				assert.isTrue(matchesIdOrSearch({id: 42, name: null}, searcher));
				assert.isFalse(matchesIdOrSearch({id: 7, name: null}, new TextSearcher('nu')));
				assert.isTrue(matchesCat({i: 42, forms: [{name: 'cat'}]}, searcher));
				assert.isTrue(matchesCat({i: 7, forms: [{name: 'English Cat'}]}, new TextSearcher('english')));
			});
		});

	});

});
