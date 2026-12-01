$(document).ready(function () {
  
    var colorSets = [
        ["#ff7f7f", "#ff7fff", "#ffbfff", "#7fffff", "#7fff7f", "#ffff7f", "#ffbf7f"],
        ["#ff1744", "#ff9100", "#ffea00", "#00e676", "#00b0ff", "#3d5afe", "#d500f9"],
        ["#ff4d6d", "#00d6a3", "#ffc300", "#5e60ce", "#f15bb5", "#00bbf9", "#a8e10c"]
    ];
    var colorSetIndex = 0;
    var counterColorIndex = 1;

    function applyCounterColors() {
        var colors = colorSets[colorSetIndex];
        $('.counter_box .counter').each(function() {
            var colorIndex = parseInt($(this).attr('data-color-index'), 10);
            $(this).find('.count_button').css('background-color', colors[colorIndex % colors.length]);
        });
    }

    $('.title_box').on('click', function() {
        colorSetIndex = (colorSetIndex + 1) % colorSets.length;
        applyCounterColors();
    });

    applyCounterColors();
    function updateProbCell($countInput) {
        var selectedInput = $('input[name="current_input"]:checked').val();
        var gameValue;
        if (selectedInput === 'game') {
            gameValue = parseInt($('.game_input').val()) || 0;
        } else if (selectedInput === 'memory') {
            gameValue = parseInt($('.memory_input').val()) || 0;
        } else {
            gameValue = 0;
        }
        
        if (gameValue < 1) {
            $countInput.closest('tr').find('.prob_cell').text('-');
            return;
        }
        var countValue = parseInt($countInput.val()) || 0;
        
        var $probCell = $countInput.closest('tr').find('.prob_cell');
        
        if (countValue === 0) {
            $probCell.text('-');
            return;
        }

        var denominator = (gameValue / countValue).toFixed(2);
        var decimalIndex = denominator.indexOf('.');
        var $decimal = $('<span>').addClass('prob_decimal').text('.');
        var $fraction = $('<span>').addClass('prob_fraction').text(denominator.substring(decimalIndex + 1));
        var $denominator = $('<span>').addClass('prob_denominator')
            .append(document.createTextNode(denominator.substring(0, decimalIndex)))
            .append($decimal)
            .append($fraction);
        $probCell.empty().append(document.createTextNode('1/'), $denominator);
    }

    $(document).on('click', '.count_button', function() {
        var $button = $(this);
        var $countInput = $button.closest('tr').find('.count_input');
        
        $button.addClass('clicked');

        setTimeout(function() {
            $button.removeClass('clicked');
        }, 100);

        var countValue = parseInt($countInput.val()) || 0;
        const val = parseInt($('input[name="switch"]:checked').val(), 10);
        $countInput.val(countValue + val);
        
        updateProbCell($countInput);
    });

    var activeSwipe = null;
    $(document).on('pointerdown', '.counter', function(event) {
        var pointer = event.originalEvent;
        if (pointer.pointerType === 'mouse') {
            return;
        }
        activeSwipe = {
            counter: $(this),
            pointerId: pointer.pointerId,
            startX: pointer.clientX,
            startY: pointer.clientY
        };
    });

    $(document).on('pointerup', function(event) {
        if (!activeSwipe) {
            return;
        }

        var pointer = event.originalEvent;
        if (pointer.pointerId !== activeSwipe.pointerId) {
            return;
        }

        var deltaX = pointer.clientX - activeSwipe.startX;
        var deltaY = pointer.clientY - activeSwipe.startY;
        var $counter = activeSwipe.counter;
        activeSwipe = null;

        if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY)) {
            return;
        }

        if (deltaX < 0) {
            $('.counter.delete-revealed').not($counter).removeClass('delete-revealed');
            $counter.addClass('delete-revealed');
        } else {
            $counter.removeClass('delete-revealed');
        }
    });

    $(document).on('pointercancel', function() {
        activeSwipe = null;
    });
    
    $(document).on('input', '.count_input', function () {
        var $countInput = $(this);
        updateProbCell($countInput);
    })
    $('.game_input').on('change', function() {
        var selectedInput = $('input[name="current_input"]:checked').val();
        if (selectedInput === 'game'){
            $('.count_input').each(function() {
                updateProbCell($(this));
            });
        }
    });
    $('.memory_input').on('change', function() {
        var selectedInput = $('input[name="current_input"]:checked').val();
        if (selectedInput === 'memory'){
            $('.count_input').each(function() {
                updateProbCell($(this));
            });
        }
    });

    $('input[name="current_input"]').on('change', function() {
        var val = $(this).val();
        if (val === 'game') {
            $('#label_for_game').addClass('current_choice');
            $('#label_for_memory').removeClass('current_choice');
        } else if (val === 'memory') {
            $('#label_for_memory').addClass('current_choice');
            $('#label_for_game').removeClass('current_choice');
        }
        $('.count_input').each(function() {
            updateProbCell($(this));
        });
    });

    // 初期状態で選択されているラジオボタンに合わせてラベルの色付け
    (function() {
        var val = $('input[name="current_input"]:checked').val();
        if (val === 'game') {
            $('#label_for_game').addClass('current_choice');
            $('#label_for_memory').removeClass('current_choice');
        } else if (val === 'memory') {
            $('#label_for_memory').addClass('current_choice');
            $('#label_for_game').removeClass('current_choice');
        }
    })();

    $('.add_button').on('click', function () {
        var $button = $(this);
        $button.addClass('clicked');
        setTimeout(function() {
            $button.removeClass('clicked');
        }, 50);
        
        var newCounter = $('.counter_copy').clone().removeClass('counter_copy').show();
        newCounter.attr('data-color-index', counterColorIndex);
        var colors = colorSets[colorSetIndex];
        var color = colors[counterColorIndex % colors.length];
        newCounter.find('.count_button').css('background-color', color);
        counterColorIndex++;
        
        $('.counter_box').append(newCounter);
    });

    $(document).on('click', '.remove_button', function() {
        $(this).closest('.counter').fadeOut(150, function() {
            $(this).remove();
        });
    });

    $(document).on('focus', '.remove_button', function() {
        $(this).closest('.counter').addClass('delete-revealed');
    });

    $(document).on('blur', '.remove_button', function() {
        $(this).closest('.counter').removeClass('delete-revealed');
    });

    $('input[name="switch"]').on('change', function () {
        const val = parseInt($(this).val(), 10);

        if (val === -1) {
            $('body').css('background-color', '#fa5555');
        } else {
            $('body').css('background-color', '#404040');
        }
    });

});