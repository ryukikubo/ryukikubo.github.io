$(document).ready(function () {

    // 五度圏データ
    // [長調, 短調, m♭5, 調号, 主和音, 下属和音, 属和音]
    const data = [
        ['C',  'Am',   'Bm♭5',  0, 'C',  'F',  'G'],
        ['G',  'Em',   'F♯m♭5', 1, 'G',  'C',  'D'],
        ['D',  'Bm',   'C♯m♭5', 2, 'D',  'G',  'A'],
        ['A',  'F♯m',  'G♯m♭5', 3, 'A',  'D',  'E'],
        ['E',  'C♯m',  'D♯m♭5', 4, 'E',  'A',  'B'],
        ['B',  'G♯m',  'A♯m♭5', 5, 'B',  'E',  'F♯'],
        ['F♯', 'D♯m', 'Fm♭5', 6, 'F♯', 'B',  'C♯'],
        ['D♭', 'B♭m',  'Cm♭5', -5, 'D♭', 'G♭', 'A♭'],
        ['A♭', 'Fm',   'Gm♭5', -4, 'A♭', 'D♭', 'E♭'],
        ['E♭', 'Cm',   'Dm♭5', -3, 'E♭', 'A♭', 'B♭'],
        ['B♭', 'Gm',   'Am♭5', -2, 'B♭', 'E♭', 'F'],
        ['F',  'Dm',   'Em♭5', -1, 'F',  'B♭', 'C']
    ];

    // 各キーのメジャースケール
    // dataと同じ順序で定義
    const majorScales = [
        ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
        ['G', 'A', 'B', 'C', 'D', 'E', 'F♯'],
        ['D', 'E', 'F♯', 'G', 'A', 'B', 'C♯'],
        ['A', 'B', 'C♯', 'D', 'E', 'F♯', 'G♯'],
        ['E', 'F♯', 'G♯', 'A', 'B', 'C♯', 'D♯'],
        ['B', 'C♯', 'D♯', 'E', 'F♯', 'G♯', 'A♯'],
        ['F♯', 'G♯', 'A♯', 'B', 'C♯', 'D♯', 'E♯'],
        ['D♭', 'E♭', 'F', 'G♭', 'A♭', 'B♭', 'C'],
        ['A♭', 'B♭', 'C', 'D♭', 'E♭', 'F', 'G'],
        ['E♭', 'F', 'G', 'A♭', 'B♭', 'C', 'D'],
        ['B♭', 'C', 'D', 'E♭', 'F', 'G', 'A'],
        ['F', 'G', 'A', 'B♭', 'C', 'D', 'E']
    ];

    const majorChordQualities = ['M7', 'm7', 'm7', 'M7', '7', 'm7', 'm7(-5)'];
    const minorChordQualities = ['m7', 'm7(-5)', 'M7', 'm7', 'm7', 'M7', '7'];

    const svg = $('#chart');
    const NS = 'http://www.w3.org/2000/svg';

    if (!svg.length) {
        console.error('#chart が見つかりません');
        return;
    }

    svg.empty();

    // コード名からルート音を取得
    function root(chord) {
        return chord.replace(/m♭5$|m$/, '');
    }

    // 円周上の座標
    function point(r, a) {

        const rad = (a - 90) * Math.PI / 180;

        return [
            200 + r * Math.cos(rad),
            200 + r * Math.sin(rad)
        ];
    }

    // 扇形パス生成
    function wedge(inner, outer, a, b) {

        const p1 = point(outer, a);
        const p2 = point(outer, b);
        const p3 = point(inner, b);
        const p4 = point(inner, a);

        return `
            M${p1.join(' ')}
            A${outer} ${outer} 0 0 1 ${p2.join(' ')}
            L${p3.join(' ')}
            A${inner} ${inner} 0 0 0 ${p4.join(' ')}
            Z
        `;
    }

    // SVG要素作成
    function make(tag, attrs, parent = svg) {

        const node = document.createElementNS(NS, tag);

        $.each(attrs, function (key, value) {
            node.setAttribute(key, value);
        });

        parent.append(node);

        return $(node);
    }

    const defs = make('defs', {});

    function addGlassGradient(id, bright, middle, dark) {
        const gradient = make('radialGradient', {
            id,
            cx: '36%',
            cy: '24%',
            r: '88%',
            fx: '30%',
            fy: '18%'
        }, defs);

        make('stop', {
            offset: '0%',
            'stop-color': bright,
            'stop-opacity': '0.36'
        }, gradient);
        make('stop', {
            offset: '48%',
            'stop-color': middle,
            'stop-opacity': '0.26'
        }, gradient);
        make('stop', {
            offset: '100%',
            'stop-color': dark,
            'stop-opacity': '0.38'
        }, gradient);
    }

    addGlassGradient('major-glass', '#d9fbff', '#7cc8dc', '#183849');
    addGlassGradient('minor-glass', '#d9fbff', '#7cc8dc', '#183849');
    addGlassGradient('diminished-glass', '#d9fbff', '#7cc8dc', '#183849');

    // 文字は回転する図形レイヤーから分離して管理する
    const rotatingLabels = [];

    // ラベル配置
    function label(value, r, angle, size, kind) {

        const p = point(r, angle);

        const text = make('text', {
            x: p[0],
            y: p[1],
            'font-size': size,
            class: `wheel-label ${kind}-label`
        }, labelLayer).text(value);

        rotatingLabels.push({ text, r, angle });
    }

    // 固定する赤枠
    function fixedOutline() {

        const p = (r, a) => point(r, a).join(' ');

        return [
            `M${p(190, -45)}`,
            `A190 190 0 0 1 ${p(190, 45)}`,
            `L${p(83, 45)}`,
            `A83 83 0 0 0 ${p(83, 15)}`,
            `L${p(28, 15)}`,
            `A28 28 0 0 0 ${p(28, -15)}`,
            `L${p(83, -15)}`,
            `A83 83 0 0 0 ${p(83, -45)}`,
            'Z'
        ].join(' ');
    }

    // 五度圏の回転グループ
    const wheel = make('g', {
        id: 'wheel-layer'
    });
    const labelLayer = make('g', {
        id: 'label-layer'
    });

    // 現在の回転角度
    let rotation = 0;
    let renderedRotation = 0;
    let rotationAnimation = 0;

    function renderRotation(angle) {
        wheel.attr('transform', `rotate(${angle} 200 200)`);

        rotatingLabels.forEach(function (label) {
            const p = point(label.r, label.angle + angle);

            label.text.attr({
                x: p[0],
                y: p[1]
            });
        });
    }

    function animateRotation(from, to) {
        cancelAnimationFrame(rotationAnimation);

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            renderedRotation = to;
            renderRotation(to);
            return;
        }

        const start = performance.now();
        const duration = 550;

        function frame(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);

            renderedRotation = from + (to - from) * eased;
            renderRotation(renderedRotation);

            if (progress < 1) {
                rotationAnimation = requestAnimationFrame(frame);
            }
        }

        rotationAnimation = requestAnimationFrame(frame);
    }

    function updateDiatonicRow(rowId, scale, qualities) {
        const row = document.getElementById(rowId);

        if (!row) {
            console.error(`#${rowId} が見つかりません`);
            return;
        }

        row.querySelectorAll('td:not(.diatonic-title)').forEach(function (cell, i) {
            cell.textContent = `${scale[i]}${qualities[i]}`;
        });
    }

    // 調の選択
    function selectKey(i) {

        const d = data[i];
        const n = d[3];

        // 選択した調を12時方向へ
        const target = -i * 30;

        // 最短方向の回転角度
        let delta = (
            (target - rotation + 540) % 360
        ) - 180;

        if (delta === -180) {
            delta = 180;
        }

        rotation += delta;

        animateRotation(renderedRotation, rotation);

        // 調名
        $('#name').text(
            `${d[0]} major / ${d[1].replace('m', '')} minor`
        );

        // 調号
        let signature = '';

        if (n === 0) {
            signature = 'none';
        } else if (n > 0) {
            signature = `♯ ${n}`;
        } else {
            signature = `♭ ${Math.abs(n)}`;
        }

        $('#info').text(
            `signature：${signature}`
        );

        // メジャースケール
        const majorScale = majorScales[i];
        
        $('#major-scale').text(
            `major：${majorScale.join('・')}`
        );

        // マイナースケール
        const minorScale = [...majorScale.slice(5), ...majorScale.slice(0, 5)];
        $('#minor-scale').text(
            `minor：${minorScale.join('・')}`
        );

        updateDiatonicRow('major-diatonic', majorScale, majorChordQualities);
        updateDiatonicRow('minor-diatonic', minorScale, minorChordQualities);
    }

    // 五度圏描画
    $.each(data, function (i, d) {

        const a = i * 30 - 15;
        const b = a + 30;

        const group = make('g', {
            class: 'segment',
            tabindex: '0',
            role: 'button',
            'aria-label': `${d[0]}長調、${d[1]}短調、${d[2]}減三和音`
        }, wheel);

        // 外側：長調
        make('path', {
            d: wedge(132, 190, a, b),
            class: 'major'
        }, group);

        // 中間：短調
        make('path', {
            d: wedge(83, 130, a, b),
            class: 'minor'
        }, group);

        // 内側：m♭5
        make('path', {
            d: wedge(28, 81, a, b),
            class: 'diminished'
        }, group);

        // 音名ラベル
        label(root(d[0]), 160, i * 30, 19, 'major');
        label(root(d[1]), 107, i * 30, 14, 'minor');
        label(root(d[2]), 56, i * 30, 12, 'diminished');

        // タップ・クリック
        group.on('click', function () {
            selectKey(i);
        });

        // キーボード
        group.on('keydown', function (e) {

            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                selectKey(i);
            }

        });

    });

    // 赤枠は固定
    make('path', {
        id: 'selection-outline',
        class: 'selection-outline',
        d: fixedOutline()
    });

    // 中央円
    make('circle', {
        cx: 200,
        cy: 200,
        r: 26,
        class: 'center'
    });

    // 中央タイトル
    make('text', {
        x: 200,
        y: 195,
        'font-size': 11
    }).text('');

    make('text', {
        x: 200,
        y: 208,
        'font-size': 6.5
    }).text('');

    // 初期表示
    selectKey(0);

});