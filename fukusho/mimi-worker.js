/* ページの中で動く中国語の聞き取り（別の糸で動かす）。音 → 80次元の特徴 → モデル → 文字。声はどこにも送らない。
   モデル：sherpa-onnx-streaming-zipformer-small-ctc-zh-int8-2025-04-01（k2-fsa、Apache-2.0）／動かす部品：onnxruntime-web 1.31.1（Microsoft、MIT）
   公開元から読み、照合値（SHA-256）が合う物だけを使う。二回目からは端末に残した物を使う */
'use strict';
var CDN='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/',HUB='https://huggingface.co/csukuangfj/sherpa-onnx-streaming-zipformer-small-ctc-zh-int8-2025-04-01/resolve/763e4e5169ede1a08c65ee03b20ee6adb797ad0a/';
var FILES=[[CDN+'ort.wasm.min.js',53796,'b8a78c408c40da65fdc8ba0846f7b2948e92a4c6d6b23cc8e4165e428ad95443'],[CDN+'ort-wasm-simd-threaded.mjs',24738,'30ed0b5cd1182ede931fea448afb567d4dc705ec957af09f108a2be5f770dac3'],
  [CDN+'ort-wasm-simd-threaded.wasm',14848852,'4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d'],[HUB+'model.int8.onnx',26342340,'68c9c943840f7d9cf3e8a4970ba50f404feb5277f611fa82b7e72267786fa84a']];
var STORE='lu-mimi-1',TOK=["<blk>","<sos/eos>","<unk>","▁ƎĽĥ","▁ƍĻŕ","▁ƌ","Ş","▁ƍ","▁ƋŞġ","▁Əťļ","▁ƋŞŐ","▁Ə","▁ƋŠħ","▁Ǝ","▁ƍĩĴ","▁ƋŞĮ","▁ƌŖŗ","▁ƍŁĪ","▁ƋţŅ","▁ƋšĹ","▁ƌŁŎ","▁ƋŠŠ","▁Ɛģň","▁ƏŕŚ","▁ƋšŒ","▁ƍłŋ","▁Ƌşĩ","▁ƌŊō","▁ƌĩŖ","▁ƌĴŇ","▁ƋŞī","▁Ƌšŋ","▁Ƌşń","▁ƏŌĢ","▁ƍĺŜ","▁ƏĤţ","▁ƌıį","▁ƋŞŠ","▁ƌŕş","▁ƋŢĽ","▁ƌİŕ","▁ƌŋţ","▁ƐĤţ","ģ","▁ƋŞĬ","▁ƌŔŜ","Ģ","▁ƎŁĬ","▁ƍŘņ","▁ƏťĻ","▁ƌįš","Ī","▁ƌœı","Ŗ","▁ƌŊĽ","Ĭ","▁ƎĥŜ","▁ƋŞœ","▁ƌĨŠ","▁ƌŤĺ","Ť","ŕ","▁ƌŊŏ","▁ƏťĨ","▁ƋşĬ","▁ƌĮĢ","▁ƏĨŐ","▁Ǝłġ","▁ƐĨĭ","ľ","▁ƍĪġ","ı","▁ƌŤĩ","▁ƎįŖ","š","▁ƌşŚ","▁Ƌšġ","ĩ","ş","▁Ǝķń","▁ƌĵĭ","ť","Š","ī","▁Ǝģş","Ĵ","▁ƋŠĭ","Ł","Ħ","ĵ","Ŕ","Ĥ","Ő","Ţ","ĭ","Ř","ķ","▁ƋŠľ","ņ","ħ","ĺ","▁ƌŌģ","▁ƌŔŃ","Ś","▁ƍŅŝ","▁ƐłŇ","Ň","▁ƌľţ","Ĺ","▁ƌŖİ","▁ƋŞĪ","ţ","▁ƍĤř","▁ƋŠĬ","▁Ƌţħ","▁ƌţĶ","œ","ō","į","▁Ǝšİ","ň","Į","Ō","İ","▁ƍĹş","▁ƌťĤ","▁ƐĢĶ","▁ƎōĮ","▁ƌİĴ","ł","▁ƌĩħ","▁ƌľŅ","ŋ","ŝ","▁Ǝšļ","▁Əġĭ","▁Əŕł","Ĩ","▁ƋŠį","▁ƍĩı","▁ƌĦŜ","▁ƌġļ","▁ƍŕķ","▁ƌĪĮ","ŗ","ŏ","▁ƌŢġ","▁Əņĭ","▁ƍĤĦ","▁ƌŝŗ","Ļ","▁ƎķŎ","Ņ","ń","▁ƌĢĽ","Ŏ","▁ƏġĢ","ĥ","▁ƍīī","ļ","ř","ś","Ń","▁ƍŁġ","▁ƍŃŁ","ĸ","ġ","▁ƌŔĽ","▁Əśŝ","▁ƋŞŊ","▁ƌŁŖ","▁ƌıō","▁ƏōĪ","Ķ","▁ƍŁŒ","▁Ǝńŋ","▁ƍĥİ","▁ƌİŐ","Œ","▁ƋŠķ","▁ƐĺŚ","ő","▁Əŝń","▁ƌŞŞ","Ŝ","▁ƐĺŔ","▁ƌŔĤ","▁ƌľŃ","Ŋ","▁ƌœŌ","▁ƎļŤ","▁ƐőĻ","▁ƌīŎ","▁ƌĩő","▁ƌīľ","▁Ƌšį","▁ƏŠő","▁ƍĪĬ","▁Əťľ","▁ƌŊŚ","▁Ɛĸť","▁ƏġĦ","▁ƍĻį","▁ƋţŁ","▁ƏŔŏ","▁Ǝıħ","▁ƌľľ","▁ƌħĮ","▁ƍřĸ","Ľ","▁ƌıĭ","▁ƍĪĶ","▁ƋŞĽ","▁ƌĦř","▁ƋţĶ","▁ƎŁń","▁ƎŒŒ","▁ƌĦŒ","▁ƍœň","▁ƍĥń","▁ƍġį","▁ƋŞš","▁ƌŊĹ","▁ƌĦŎ","▁ƌıŒ","▁ƌİĩ","▁ƍŖķ","▁ƌŝŘ","▁Ƌšī","▁ƏŤş","▁ƍĺŅ","▁ƐĨĮ","▁ƌŁŠ","▁ƏŇő","▁Əŋť","▁ƌŊŐ","▁ƍľŚ","▁ƎľŞ","▁ƋŞŁ","▁ƋţĮ","▁ƌĤİ","▁ƍŒņ","▁ƐłŃ","▁ƌĴġ","▁ƍĪĮ","▁ƌŠķ","▁ƎœĪ","▁ƍġō","▁ƌŋř","▁ƍŁŠ","▁ƍŁĩ","▁ƌĨŅ","▁ƏśŖ","▁ƐŇĻ","▁ƌīŅ","▁ƍĹŖ","▁ƍŁń","▁ƌŞģ","▁ƎľŚ","▁ƎĪş","▁ƐľŜ","▁ƎŤį","▁ƐĤŎ","▁ƍįŋ","▁ƐĨĴ","▁ƌŠŌ","▁Ɛĵŗ","▁ƏōĢ","▁ƍĺŋ","▁ƌĦő","▁ƏŔŘ","▁ƌŝŋ","▁ƌĦœ","▁Ƌşł","▁ƌŖĴ","▁ƌħĦ","▁ƎľŔ","▁Əśĥ","▁ƐġĽ","▁ƋŠō","▁ƌıĺ","▁ƌĦĩ","▁ƐĨİ","▁Əōň","▁Ƌťņ","▁ƌŔĭ","▁ƍĩĹ","▁ƏţŌ","▁ƌıĩ","▁ƋŞĨ","▁ƌıĤ","▁ƌĦŋ","▁ƌİĻ","▁ƍŚš","▁ƌĭĹ","▁ƍœŊ","▁ƎšĶ","▁Ǝļţ","▁ƌşř","▁ƌİő","▁ƍŖŚ","▁ƍĸŖ","▁ƋŞĤ","▁ƍİı","▁Əŕŋ","▁ƌŖħ","▁ƌİĮ","▁ƌĩŏ","▁ƌĶį","▁Ǝķś","▁ƍķŤ","▁ƌŊń","▁ƌıĴ","▁ƏņŎ","▁ƍķŜ","▁ƐĺŎ","▁ƌİň","▁Əģņ","▁ƌŞĩ","▁ƍĹĨ","▁ƍĸŚ","▁ƏŔŊ","▁ƍŕİ","▁ƌħľ","▁ƎŁŢ","▁ƏŤĤ","▁ƌİĬ","▁Ǝřš","▁ƌşŜ","▁ƌœŏ","▁ƌŔĪ","▁ƌİĺ","▁ƎĺĦ","▁ƋŞķ","▁ƌįń","▁ƎĪŏ","▁ƍġł","▁ƌńŠ","▁ƌŞŌ","▁ƐŏŒ","▁ƌōĬ","▁ƍĪŤ","▁ƌŤġ","▁ƌĩĽ","▁ƋŠŊ","▁ƌıĮ","▁ƏŜī","▁ƌĶĢ","▁ƎįĬ","▁ƌĴŎ","▁ƌŢŅ","▁ƌŢŠ","▁ƎŔņ","▁Ƌšň","▁Ƌţİ","▁ƏĨř","▁ƌşŘ","▁ƋŞį","▁Ƌšŝ","▁ƋşŖ","▁Ǝĩŗ","▁ƐĽŤ","▁ƌĵŗ","▁ƐŁġ","▁ƍġš","▁ƍœš","▁ƌťő","▁ƌİŞ","▁ƌĶŐ","▁Ƌťł","▁Əīģ","▁Ɛňį","▁ƍĩĻ","▁ƋšŜ","▁ƋŞĹ","▁Əŝŕ","▁ƌĮĤ","▁ƌŊĥ","▁ƎŔĺ","▁ƍĭĢ","▁Ƌţĸ","▁ƌŗŗ","▁ƌĭĦ","▁ƎŠť","▁ƍŞĦ","▁ƎŋŃ","▁ƍĭĨ","▁ƌĩŜ","▁ƌĮĸ","▁ƌıĥ","▁ƌňŖ","▁ƍĩť","▁ƎņŔ","▁ƌĦĪ","▁ƌŔş","▁ƌłĺ","▁ƍģŎ","▁ƍŒŇ","▁Ǝķŝ","▁Ƌšš","▁ƍśŝ","▁ƍīĸ","▁ƏŔŖ","▁ƌĴĻ","▁ƎŎĬ","▁ƍŁĬ","▁ƍĬť","▁ƌĻľ","▁ƍĻĶ","▁ƋşŌ","▁ƋŤť","▁ƏŖĤ","▁ƏĪŘ","▁ƍĹŕ","▁ƍŖĴ","▁ƌĹŁ","▁ƍŜĩ","▁Əņġ","▁ƌŠĸ","▁ƎıĤ","▁ƌţŗ","▁ƍśĢ","▁ƌĭš","▁ƏťĴ","▁ƌħś","▁ƌĴī","▁ƍŅŢ","▁ƐĻń","▁ƋŠŘ","▁ƎŏŠ","▁ƎŌš","▁ƌšŠ","▁ƎőĬ","▁Ǝšœ","▁ƍřŎ","▁ƌŢİ","▁ƌīŃ","▁ƍŁľ","▁ƍŗģ","▁ƍīŋ","▁Ǝķŗ","▁ƌĦĤ","▁ƌĭŠ","▁ƌĶĩ","▁ƏŔŠ","▁Əīŗ","▁ƍĬĪ","▁ƍŔś","▁ƌĸħ","▁ƍłį","▁ƏŖĢ","▁ƍĺŏ","▁ƌńį","▁ƌĴţ","▁ƌĮī","▁ƐġĪ","▁ƏţŒ","▁ƍłņ","▁ƏťŃ","▁ƍŅş","▁ƏŔņ","▁ƌŕŢ","▁Ǝĸĭ","▁ƍĸļ","▁Ƌţť","▁ƍķť","▁ƌİī","▁ƍŁĮ","▁ƌİŝ","▁ƍĢŕ","▁ƌĭĺ","▁ƐĻř","▁ƏĮŕ","▁Ƌţį","▁ƏŤŤ","▁ƌŌĩ","▁ƍłť","▁ƌťĦ","▁ƌĶŋ","▁Əōģ","▁ƍĮŔ","▁ƌĦĬ","▁ƎĤœ","▁ƍœŋ","▁ƌġŢ","▁ƌŤŔ","▁ƌħř","▁ƎĢő","▁Ǝŗš","▁ƋŢŅ","▁ƌœĺ","▁ƌİŖ","▁ƏťŁ","▁ƌŊĮ","▁ƌĮŚ","▁ƌŊŗ","▁ƌīņ","▁Ɛķļ","▁Ƌť","▁ƏġĤ","▁Əťı","▁ƐĶ","▁ƍġĢ","▁ƎŒĴ","▁ƌīń","▁ƌīť","▁ƌŗĸ","▁ƏŚş","▁ƎŠŇ","▁ƍļĽ","▁ƏĢķ","▁ƍŝŗ","▁ƐŌĹ","▁ƍĹœ","▁Əţš","▁Əōħ","▁ƌĨħ","▁ƐŇħ","▁Əŕħ","▁ƍŘš","▁ƍŃĺ","▁ƎŘŤ","▁ƎōĴ","▁ƌĦš","▁ƏŕĢ","▁ƌŞŔ","▁ƐĽİ","▁ƌŤŝ","▁ƌŇŃ","▁ƏŖŇ","▁ƍġĸ","▁ƌţŇ","▁ƌĮĺ","▁ƌŊő","▁ƌİŋ","▁ƏŎġ","▁ƍŜŎ","▁ƌŝŔ","▁ƏŚŎ","▁Ɛńř","▁ƌŊĨ","▁ƏŜř","▁ƍĦŇ","▁ƍŁŐ","▁ƍšņ","▁ƌŖķ","▁ƐġŅ","▁ƌĥť","▁ƍķş","▁ƎįĨ","▁ƎĦō","▁ƐļŇ","▁ƍŕĮ","▁Ǝšń","▁ƍĻŤ","▁ƐļĦ","▁ƌĩľ","▁Əļţ","▁ƎţĴ","▁Ɛňń","▁ƎīŜ","▁ƎŐĢ","▁ƍįŎ","▁ƌŋş","▁ƍīġ","▁Ƌšţ","▁ƋŢĺ","▁Ǝšĩ","▁ƐĦĵ","▁ƍŁŕ","▁Əŗņ","▁ƎĪĨ","▁ƌİŌ","▁ƏĥŞ","▁Əōĥ","▁ƋşŅ","▁ƌĮĹ","▁ƍņĩ","▁ƍŅĨ","▁ƌĶĮ","▁ƋşĪ","▁ƍĬŒ","▁ƌŞĤ","▁ƏŕĪ","▁ƎŚō","▁ƍķŕ","▁ƏŔŞ","▁Əŕŝ","▁ƎľĻ","▁ƌŔř","▁ƌħļ","▁Ɛšĥ","▁ƌŘĢ","▁ƌŔŇ","▁Əģŕ","▁ƌİĹ","▁ƍłġ","▁ƋŢŊ","▁Ƌşı","▁Ǝĸļ","▁ƌœĻ","▁Əıţ","▁ƌįĬ","▁Əŝĭ","▁ƌįħ","▁Ǝįŏ","▁ƌĩļ","▁ƎŠō","▁ƍłĤ","▁ƐļŊ","▁ƎŊŤ","▁ƎĩŜ","▁Ǝţĺ","▁ƌĮį","▁Əıŋ","▁Əśľ","▁ƏŜĦ","▁ƐšĴ","▁ƏŔŤ","▁ƎŅŚ","▁Ɛľħ","▁ƌŏĽ","▁ƋŞĶ","▁ƏĢī","▁ƐŤļ","▁Ǝšł","▁ƍŃĢ","▁ƏŝĴ","▁ƐňŃ","▁ƌŔĻ","▁ƎŔġ","▁ƎŊŠ","▁ƌňő","▁Ǝőļ","▁ƋŢĢ","▁ƌġĵ","▁ƌŗġ","▁ƍĸĩ","▁ƍŌģ","▁Ɛġń","▁ƍĸĦ","▁ƌŞĭ","▁ƎķĽ","▁ƍĻń","▁ƌĩĻ","▁Ǝšō","▁ƏŔŔ","▁ƌťś","▁ƌĦŝ","▁ƎšŚ","▁ƍńŋ","▁ƌĩĨ","▁ƏĨŚ","▁ƏĬŗ","▁ƍŞŞ","▁Ǝšħ","▁ƌŢń","▁ƌīŏ","▁ƌŢĸ","▁ƌĮĨ","▁ƌľŇ","▁ƍįĪ","▁ƏĩŒ","▁ƍĥť","▁ƍĩŝ","▁Əōĵ","▁ƌĩš","▁Ɛļŏ","▁ƏĥĴ","▁ƌłı","▁ƍŠı","▁Ǝĩŝ","▁ƌĹł","▁ƌŔł","▁ƍĮŇ","▁ƌŤĦ","▁ƍįĵ","▁ƌŃĬ","▁ƐŇĥ","▁ƍĵœ","▁ƌħŘ","▁ƍŎņ","▁Ǝőń","▁ƍĭŠ","▁ƋŢŢ","▁ƌĦŗ","▁ƐġĢ","▁ƌİĭ","▁ƌōı","▁ƎţŔ","▁ƌĢŁ","▁ƋŤĬ","▁ƍŁł","▁ƐĻť","▁ƏŚŇ","▁Ǝšĥ","▁ƍśį","▁ƌĨš","▁ƎŠŌ","▁ƋŠĴ","▁ƌĦŚ","▁ƍŗń","▁ƋŠŒ","▁ƏňĦ","▁Ǝńř","▁ƌĮř","▁ƋŠĪ","▁ƌĦś","▁Ƌşį","▁ƏĤĭ","▁Ɛŋœ","▁ƎŏŜ","▁Ɛłĵ","▁Əŕĸ","▁ƎŚŅ","▁ƌŝŚ","▁ƎĽĨ","▁ƋťŔ","▁ƋŠť","▁ƍĭĪ","▁ƎŋŎ","▁ƎŅķ","▁ƐļĮ","▁ƌşť","▁Ǝńœ","▁Ǝĺľ","▁ƋšĦ","▁Ǝłņ","▁Ǝįŕ","▁ƎŤŊ","▁Ǝŗř","▁ƌİģ","▁ƏŖĩ","▁ƌŗŃ","▁ƍřŇ","▁ƍįō","▁ƌŠĺ","▁ƍńı","▁Əņŋ","▁ƐĻŘ","▁ƍľŤ","▁ƌĢŋ","▁ƍĸŇ","▁ƌŇĤ","▁ƌĦŖ","▁ƌŖţ","▁ƍļŔ","▁ƐĦĮ","▁ƌĶŌ","▁Ɛļĩ","▁Ɛġģ","▁ƍœŌ","▁ƌŋĨ","▁ƏĬŌ","▁ƌĴř","▁ƐĢĨ","▁ƌŠŁ","▁ƍĬŏ","▁ƏœŌ","▁ƌŕĭ","▁ƋşĦ","▁ƍŋĽ","▁ƌŎĻ","▁ƐĶŜ","▁ƋŤł","▁ƌŠŝ","▁ƏśŜ","▁Əŕœ","▁ƍġŋ","▁ƌľŚ","▁ƐĻŚ","▁ƍœŇ","▁Əťį","▁ƏĬİ","▁ƌŊŁ","▁ƎŌİ","▁ƋŢĻ","▁ƌħŝ","▁ƏŚń","▁ƋŠő","▁Əŕš","▁ƍīŊ","▁Ɛņş","▁ƌŝŌ","▁ƌŝŃ","▁ƋŤľ","▁ƌŗģ","▁ƌİŘ","▁ƋŞŋ","▁ƐŐĭ","▁ƌľŤ","▁ƎĩŞ","▁ƍŃĥ","▁ƌĸŋ","▁ƌļŎ","▁ƌİŊ","▁ƎĺĨ","▁ƍŢķ","▁ƎōŖ","▁ƌĩł","▁ƐņŤ","▁ƌĢĨ","▁ƏĥĽ","▁Ƌťŏ","▁Ǝľī","▁ƎœĹ","▁Ɛłļ","▁ƎįĪ","▁ƍļŕ","▁ƋŠĽ","▁ƐłŅ","▁Ǝœķ","▁ƎĽŔ","▁ƍŞŏ","▁Ɛĵń","▁ƏģĪ","▁Əņň","▁Ǝİœ","▁ƌŗĦ","▁ƎĬŒ","▁ƍŘş","▁ƎĢś","▁ƍŕľ","▁ƋŞŤ","▁ƌİř","▁ƍĬĦ","▁Əťţ","▁ƌŢş","▁ƌœň","▁ƏŚō","▁ƏļĽ","▁ƌıŞ","▁ƋŢļ","▁ƌŞł","▁ƍĹļ","▁ƐņŠ","▁ƍĨģ","▁ƌĨİ","▁Ɛļı","▁ƌťĺ","▁ƏśĽ","▁ƎĹĺ","▁Ǝŏť","▁Əįŝ","▁ƍŋŢ","▁ƌťļ","▁ƍťġ","▁Ɛņš","▁ƋŠŔ","▁ƌŁń","▁ƋŠĵ","▁Ɛġġ","▁ƍłŤ","▁ƍĪť","▁ƎĪľ","▁ƌĦĦ","▁Ɛķġ","▁ƏŚň","▁ƍŒŤ","▁ƍĻŋ","▁ƌłĽ","▁ƏŕŤ","▁ƍłĴ","▁ƎšĤ","▁Əŕĥ","▁ƍļŠ","▁ƍķš","▁ƋšĻ","▁ƍŕĸ","▁ƌŋĺ","▁ƌŕħ","▁ƎŎř","▁ƐŌļ","▁ƎĪĭ","▁ƋšŊ","▁ƎĹĴ","▁ƐŇĴ","▁ƏŚś","▁ƍĤī","▁ƍŘř","▁ƌĮŖ","▁ƏĢĭ","▁ƍġŐ","▁ƌĩĺ","▁ƌŕń","▁ƌĩĵ","▁ƌĮĩ","▁Ǝōŕ","▁ƏļĴ","▁Ǝķš","▁ƏģŘ","▁ƍŒō","▁ƌŔĩ","▁ƍĺŇ","▁ƌĩŊ","▁ƌĹĥ","▁ƌĮņ","▁ƌŤĬ","▁ƌĦĮ","▁ƍłŎ","▁ƌıŌ","▁ƍĬĮ","▁Ƌşŗ","▁ƏŃĮ","▁ƍŚŤ","▁ƍĩİ","▁ƌœļ","▁ƌĻŚ","▁ƍŅŞ","▁Ǝőŕ","▁ƍġġ","▁ƍŗĪ","▁ƍıŃ","▁ƎőŅ","▁ƍĸň","▁ƌŏħ","▁ƋŞŚ","▁ƍŁŎ","▁ƍŕĵ","▁ƍĬľ","▁ƏİŁ","▁ƍĺİ","▁ƎŢŠ","▁Ǝĸŋ","▁ƏŖĶ","▁ƌŔŊ","▁ƌŢģ","▁ƍŇŌ","▁ƌŕĵ","▁ƌĮĽ","▁ƌİŜ","▁ƍŅņ","▁Ɛļħ","▁ƍśĬ","▁ƍĶĮ","▁ƐľŎ","▁ƌłİ","▁ƌĦĥ","▁ƐĻś","▁ƎţŐ","▁Əśś","▁ƌŖŊ","▁ƎĹő","▁ƌĴŢ","▁ƏĬŋ","▁ƌġń","▁ƏĤņ","▁ƍīĶ","▁ƌŢŗ","▁Ɛņť","▁ƍłı","▁ƌĮŅ","▁Ɛħĵ","▁ƎšŐ","▁ƐŒŢ","▁ƐŁŘ","▁ƎŁĢ","▁Ǝħń","▁ƍŘĪ","▁ƍĸĴ","▁ƍĻŎ","▁Ǝōġ","▁ƍĢı","▁ƎŊŢ","▁ƌŎĢ","▁ƋšĬ","▁ƋŢŖ","▁ƏĪŕ","▁ƌŁĩ","▁Ǝīŕ","▁ƐĻŜ","▁Ǝťš","▁ƏŚœ","▁ƌŋŜ","▁ƐņŜ","▁Əĥİ","▁ƌĪō","▁ƌĮő","▁ƌŌš","▁ƎōŌ","▁Ƌşĭ","▁ƎŠŐ","▁ƌńń","▁ƌŊİ","▁ƍĮń","▁ƌŠœ","▁ƏĤĤ","▁ƌĢİ","▁ƌţĵ","▁ƏţŔ","▁ƌħŁ","▁ƐŐŎ","▁ƌşĦ","Ɛ","Ə","Ǝ","ƍ","Ƌ","ƌ","▁"];
var got=[0,0,0,0],TOTAL=FILES.reduce(function(a,f){return a+f[1];},0),told=-1;
function progress(){var p=Math.floor(got.reduce(function(a,b){return a+b;},0)/TOTAL*100);if(p!==told){told=p;postMessage({type:'progress',p:p});}}
async function sha(buf){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf))).map(function(b){return b.toString(16).padStart(2,'0');}).join('');}
async function get(i){
  var url=FILES[i][0],size=FILES[i][1],sum=FILES[i][2],store=null,r=null,buf;
  try{store=await caches.open(STORE);r=await store.match(url);}catch(e){}
  if(r){buf=await r.arrayBuffer();if(await sha(buf)===sum){got[i]=size;progress();return buf;}try{await store.delete(url);}catch(e){}}
  r=await fetch(url);if(!r.ok)throw new Error('読み込めない '+r.status+' '+url.split('/').pop());
  if(r.body&&r.body.getReader){
    var all=new Uint8Array(size),at=0,rd=r.body.getReader();
    for(;;){var x=await rd.read();if(x.done)break;if(at+x.value.length>size)throw new Error('大きさが違う '+url.split('/').pop());all.set(x.value,at);at+=x.value.length;got[i]=at;progress();}
    buf=at===size?all.buffer:all.slice(0,at).buffer;
  }else buf=await r.arrayBuffer();
  if(await sha(buf)!==sum)throw new Error('照合値が合わない '+url.split('/').pop());
  got[i]=size;progress();
  if(store)try{await store.put(url,new Response(buf.slice(0)));}catch(e){}
  return buf;
}

/* 文字の部品（バイト単位）を漢字に戻す */
var C2B={};(function(){var b,c=288;for(b=0;b<32;b++)C2B[String.fromCharCode(256+b)]=b;for(;b<127;b++)C2B[String.fromCharCode(b)]=b;for(;b<256;c++){if([306,307,319,320,329,383].indexOf(c)>=0)continue;C2B[String.fromCharCode(c)]=b++;}})();
var DEC=new TextDecoder('utf-8');
function words(ids){return ids.map(function(i){return TOK[i];}).join('').split('\u2581').map(function(w){return DEC.decode(Uint8Array.from(Array.from(w).map(function(c){return C2B[c];})));}).join('').replace(/\ufffd/g,'');}

/* 特徴（kaldi の fbank と同じ：25ms/10ms、povey 窓、80本） */
var WIN=new Float64Array(400),MEL=[],COS=new Float64Array(256),SIN=new Float64Array(256),REV=new Uint16Array(512);
(function(){
  var i,m,k;for(i=0;i<400;i++)WIN[i]=Math.pow(.5-.5*Math.cos(2*Math.PI*i/399),.85);
  for(i=0;i<256;i++){COS[i]=Math.cos(2*Math.PI*i/512);SIN[i]=-Math.sin(2*Math.PI*i/512);}
  for(i=0;i<512;i++){var r=0;for(k=0;k<9;k++)if(i&(1<<k))r|=1<<(8-k);REV[i]=r;}
  function mel(f){return 1127*Math.log(1+f/700);}
  var lo=mel(20),d=(mel(7600)-lo)/81;
  for(m=0;m<80;m++){var a=lo+m*d,c=a+d,b=c+d,w=[],s=-1;for(k=0;k<256;k++){var f=mel(k*31.25),v=Math.min((f-a)/(c-a),(b-f)/(b-c));if(v>0){if(s<0)s=k;w.push(v);}}MEL.push([s,w]);}
})();
var re=new Float64Array(512),im=new Float64Array(512),fr=new Float64Array(512),pw=new Float64Array(257);
function frame(x,at,out,o){
  var i,j,k,n,mean=0;for(i=0;i<400;i++)mean+=x[at+i];mean/=400;
  fr.fill(0);for(i=399;i>0;i--)fr[i]=(x[at+i]-mean-.97*(x[at+i-1]-mean))*WIN[i];fr[0]=(x[at]-mean)*(1-.97)*WIN[0];
  for(i=0;i<512;i++){re[i]=fr[REV[i]];im[i]=0;}
  for(n=1;n<512;n<<=1){var st=256/n;for(i=0;i<512;i+=2*n)for(j=0;j<n;j++){k=j*st;var a=i+j,b=a+n,tr=re[b]*COS[k]-im[b]*SIN[k],ti=re[b]*SIN[k]+im[b]*COS[k];re[b]=re[a]-tr;im[b]=im[a]-ti;re[a]+=tr;im[a]+=ti;}}
  for(i=0;i<=256;i++)pw[i]=re[i]*re[i]+im[i]*im[i];
  for(i=0;i<80;i++){var s=MEL[i][0],w=MEL[i][1],e=0;for(j=0;j<w.length;j++)e+=w[j]*pw[s+j];out[o+i]=Math.log(Math.max(e,1.1920929e-7));}
}

/* 48kHz などの音を 16kHz にする（折り返しを切る窓つき sinc） */
function Resampler(rate){this.r=rate/16000;this.buf=new Float32Array(0);this.pos=0;this.h=Math.ceil(16*Math.max(1,this.r));this.fc=Math.min(1,16000/rate)*.94;}
Resampler.prototype.push=function(x){
  if(this.r===1)return x;
  var b=new Float32Array(this.buf.length+x.length);b.set(this.buf);b.set(x,this.buf.length);var out=[],h=this.h,p=this.pos,fc=this.fc;
  while(p+h<b.length){var c=Math.floor(p),s=0;for(var i=Math.max(0,c-h+1);i<=c+h;i++){var t=i-p,u=Math.PI*t*fc,q=Math.abs(t)<1e-9?1:Math.sin(u)/u;s+=b[i]*q*fc*(.5+.5*Math.cos(Math.PI*t/h));}out.push(s);p+=this.r;}
  var cut=Math.max(0,Math.floor(p)-h);this.buf=b.slice(cut);this.pos=p-cut;return Float32Array.from(out);
};

var T=77,HOP=64,session=null,inputs=null,job=Promise.resolve(),run=null;
function zeros(m){var d=m.shape.map(function(v){return typeof v==='string'?1:v;}),n=d.reduce(function(a,b){return a*b;},1);return m.type==='int64'?new ort.Tensor('int64',new BigInt64Array(n),d):new ort.Tensor('float32',new Float32Array(n),d);}
function fresh(id,rate){var st={};inputs.forEach(function(m){if(m.name!=='x')st[m.name]=zeros(m);});return{id:id,st:st,rs:new Resampler(rate||16000),x:new Float32Array(3200),n:0,f:new Float32Array(0),ids:[],at:[],k:0,all:[],prev:0,text:'',heard:0,spent:0};}
async function feed(u,pcm){
  u.all.push(pcm);
  var x=new Float32Array(u.x.length+pcm.length);x.set(u.x);x.set(pcm,u.x.length);u.x=x;u.heard+=pcm.length;
  /* 枠 i は 160i-120 から400点。頭は無音なので、足りない分も無音でよい */
  var add=[],at;while((at=u.n*160-120-(u.off||0))+400<=u.x.length){var o=new Float32Array(80);if(at<0){var y=new Float32Array(400);y.set(u.x.subarray(0,400+at),-at);frame(y,0,o,0);}else frame(u.x,at,o,0);add.push(o);u.n++;}
  var drop=Math.max(0,u.n*160-120-(u.off||0));if(drop>0){u.x=u.x.slice(drop);u.off=(u.off||0)+drop;}
  if(add.length){var f=new Float32Array(u.f.length+add.length*80);f.set(u.f);add.forEach(function(o,i){f.set(o,u.f.length+i*80);});u.f=f;}
  while(u.f.length>=T*80){
    if(run!==u)return;
    var t0=performance.now(),feeds=Object.assign({x:new ort.Tensor('float32',u.f.slice(0,T*80),[1,T,80])},u.st),r=await session.run(feeds),L=r[session.outputNames[0]];
    for(var i=1;i<session.outputNames.length;i++)u.st[inputs[i].name]=r[session.outputNames[i]];
    var D=L.data,V=L.dims[2];for(var k=0;k<L.dims[1];k++){var best=0,bv=-1e9;for(var v=0;v<V;v++)if(D[k*V+v]>bv){bv=D[k*V+v];best=v;}if(best>2&&best!==u.prev){u.ids.push(best);u.at.push((u.k+k)*.04-.2);}u.prev=best;}u.k+=L.dims[1];
    u.f=u.f.slice(HOP*80);u.spent+=performance.now()-t0;var text=words(u.ids);
    if(text!==u.text){u.text=text;postMessage({type:'text',id:u.id,text:text});}
  }
}
/* 字ごとの、聞こえた時刻（秒）。部品の頭の印（▁）で字に分ける */
function chars(u){var a=[];u.ids.forEach(function(id,i){if(TOK[id][0]==='\u2581'||!a.length)a.push([[],u.at[i]]);a[a.length-1][0].push(id);});return a.map(function(c){return[words(c[0]),c[1]];}).filter(function(c){return c[0];});}
/* 声の高さを線にする部品（koe.js）。言い終わった声を一つだけ覚えておき、頼まれた時に計算する。部品が読めなくても、聞き取りは動く */
var kept=null;try{importScripts('koe.js'+self.location.search);}catch(e){}
function koe(m){
  var x=new Float32Array(kept.n),o=0;kept.all.forEach(function(p){x.set(p,o);o+=p.length;});
  var n=Math.floor((x.length+80)/160),f=new Float32Array(n*80),y=new Float32Array(400);
  for(var i=0;i<n;i++){for(var k=0;k<400;k++){var p=i*160-120+k;y[k]=p>=0&&p<x.length?x[p]:0;}frame(y,0,f,i*80);}
  return Koe.curves(x,f,m.hits,m.q);
}
function then(f){job=job.then(f).catch(function(e){postMessage({type:'error',message:String(e&&e.message||e)});});}
async function init(){
  var b=await Promise.all([0,1,2,3].map(get));postMessage({type:'progress',p:100});
  importScripts(URL.createObjectURL(new Blob([b[0]],{type:'text/javascript'})));
  ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.wasmPaths={mjs:URL.createObjectURL(new Blob([b[1]],{type:'text/javascript'}))};ort.env.wasm.wasmBinary=b[2];
  session=await ort.InferenceSession.create(new Uint8Array(b[3]),{executionProviders:['wasm'],graphOptimizationLevel:'all'});inputs=session.inputMetadata;b=null;
  run=fresh(-1);var t=performance.now();await feed(run,new Float32Array(16000));t=performance.now()-t;run=null;postMessage({type:'ready',ms:Math.round(t)});
}
onmessage=function(e){
  var m=e.data;
  if(m.type==='init')init().catch(function(x){postMessage({type:'fail',message:String(x&&x.message||x)});});
  else if(m.type==='start')then(function(){run=fresh(m.id,m.rate);});
  else if(m.type==='pcm'){then(function(){if(run&&run.id===m.id)return feed(run,run.rs.push(m.x));});}
  else if(m.type==='end')then(async function(){var u=run;if(!u||u.id!==m.id)return;kept={id:u.id,all:u.all.slice(),n:u.heard};await feed(u,new Float32Array(12800));if(run===u){run=null;postMessage({type:'done',id:u.id,text:u.text,chars:chars(u),sec:u.heard/16000,spent:u.spent/1000});}});
  else if(m.type==='koe')then(function(){var t=performance.now(),r=null;try{if(kept&&kept.id===m.id&&self.Koe)r=koe(m);}catch(x){}postMessage({type:'koe',id:m.id,r:r,ms:Math.round(performance.now()-t)});});
  else if(m.type==='drop'){if(run&&run.id===m.id)run=null;then(function(){if(run&&run.id===m.id)run=null;});}
};
