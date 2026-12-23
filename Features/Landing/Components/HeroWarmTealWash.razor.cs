using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace CloudZen.Features.Landing.Components;

/// <summary>
/// Hero with four product mocks that rotate on a timer. The first render matches the static
/// splash in index.html (mock 0, final state, no animation); rotation starts after the first
/// render unless the visitor prefers reduced motion.
/// </summary>
public sealed partial class HeroWarmTealWash : IAsyncDisposable
{
    private const int SlideCount = 4;

    // Keep in sync with the hero-mock-progress animation duration in wwwroot/css/motion.css.
    private static readonly TimeSpan SlideDuration = TimeSpan.FromMilliseconds(6500);
    private static readonly TimeSpan Tick = TimeSpan.FromMilliseconds(100);

    private readonly CancellationTokenSource _cts = new();

    private int _active;
    private bool _hasRotated;
    private bool _isRotating;
    private bool _userPaused;
    private bool _hoverPaused;
    private TimeSpan _elapsed;

    [Inject] private IJSRuntime JS { get; set; } = default!;

    private bool Paused => _userPaused || _hoverPaused;

    private bool IsActive(int index) => _active == index;

    private string PanelClass(int index)
    {
        string state = IsActive(index) ? " is-active" : string.Empty;
        string play = _hasRotated ? " mock-play" : string.Empty;
        return $"hero-mock-panel flex flex-col{state}{play}";
    }

    private string FillClass(int index) =>
        _isRotating && IsActive(index) ? "hero-mock-fill is-running" : "hero-mock-fill";

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (!firstRender)
        {
            return;
        }

        bool reduceMotion;
        try
        {
            reduceMotion = await JS.InvokeAsync<bool>("czPrefersReducedMotion", _cts.Token);
        }
        catch (OperationCanceledException)
        {
            return; // disposed before the first render settled
        }
        catch (JSException)
        {
            return; // helper missing: stay on the static first mock rather than rotate blind
        }

        if (reduceMotion)
        {
            return;
        }

        _isRotating = true;
        StateHasChanged();
        _ = RunRotationAsync(_cts.Token);
    }

    private async Task RunRotationAsync(CancellationToken cancellationToken)
    {
        using PeriodicTimer timer = new(Tick);
        try
        {
            while (await timer.WaitForNextTickAsync(cancellationToken))
            {
                if (Paused)
                {
                    continue;
                }

                _elapsed += Tick;
                if (_elapsed < SlideDuration)
                {
                    continue;
                }

                Select((_active + 1) % SlideCount);
                await InvokeAsync(StateHasChanged);
            }
        }
        catch (OperationCanceledException)
        {
            // component disposed: loop ends
        }
    }

    private void Select(int index)
    {
        if (index == _active)
        {
            return;
        }

        _active = index;
        _hasRotated = true;
        _elapsed = TimeSpan.Zero;
    }

    private void SetHover(bool isHovering) => _hoverPaused = isHovering;

    private void TogglePause() => _userPaused = !_userPaused;

    public ValueTask DisposeAsync()
    {
        Dispose(); // Blazor calls only DisposeAsync when both are implemented; keep the language subscription clean
        _cts.Cancel();
        _cts.Dispose();
        return ValueTask.CompletedTask;
    }
}
