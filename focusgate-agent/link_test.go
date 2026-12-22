package main

import (
	"os"
	"path/filepath"
	"sync"
	"testing"
	"time"
)

func tmpState(t *testing.T) {
	d := t.TempDir()
	t.Setenv("XDG_CONFIG_HOME", d)
	t.Setenv("APPDATA", d)
}

func TestLinkSurvivesBrokenState(t *testing.T) {
	tmpState(t)
	s := NewState()
	s.Token, s.DeviceID, s.DeviceName, s.ResetSeen = "tok", "id1", "PC", 42
	if err := s.Save(); err != nil {
		t.Fatal(err)
	}
	for name, bad := range map[string][]byte{"nul": make([]byte, 500), "empty": {}, "cut": []byte(`{"token":"to`)} {
		if err := os.WriteFile(statePath(), bad, 0o600); err != nil {
			t.Fatal(err)
		}
		if g := LoadState(); g.Token != "tok" || g.DeviceID != "id1" || g.ResetSeen != 42 || g.Usage == nil {
			t.Fatalf("%s: ulanish yo'qoldi: %q", name, g.Token)
		}
	}
	_ = os.Remove(statePath())
	if LoadState().Token != "tok" {
		t.Fatal("state.json yo'q — ulanish yo'qoldi")
	}
	// Haqiqiy uzish: device.json qaytarib qo'ymasin
	s.Token = ""
	_ = s.Save()
	if LoadState().Token != "" {
		t.Fatal("uzilgan qurilma tirilib qoldi")
	}
}

// Eski versiyadan yangilanish: device.json hali yo'q, birinchi Save uni yaratadi
func TestLinkMigrates(t *testing.T) {
	tmpState(t)
	_ = os.MkdirAll(filepath.Dir(statePath()), 0o700)
	_ = os.WriteFile(statePath(), []byte(`{"token":"old"}`), 0o600)
	s := LoadState()
	_ = s.Save()
	if _, err := os.Stat(linkPath()); s.Token != "old" || err != nil {
		t.Fatal("ko'chmadi", err)
	}
}

func TestSaveConcurrent(t *testing.T) {
	tmpState(t)
	s := NewState()
	s.Token = "tok"
	var wg sync.WaitGroup
	for i := 0; i < 20; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			if err := s.Save(); err != nil {
				t.Error(err)
			}
		}()
	}
	wg.Wait()
	if LoadState().Token != "tok" {
		t.Fatal("token yo'q")
	}
}

func TestAutoPair(t *testing.T) {
	for _, c := range []struct {
		a []string
		w bool
	}{{nil, true}, {[]string{"--first-run"}, true}, {[]string{"--background"}, false}, {[]string{"--background", "--updated"}, false}, {[]string{"--app"}, false}} {
		if AutoPair(c.a) != c.w {
			t.Errorf("%v", c.a)
		}
	}
}

func TestAuthLost(t *testing.T) {
	var a AuthLost
	t0 := time.Now()
	if a.Fail(t0) || a.Fail(t0.Add(5*time.Second)) || a.Fail(t0.Add(10*time.Second)) {
		t.Fatal("erta uzildi")
	}
	if !a.Fail(t0.Add(70 * time.Second)) {
		t.Fatal("uzilishi kerak edi")
	}
	a.Reset()
	if a.Fail(t0.Add(200 * time.Second)) {
		t.Fatal("reset ishlamadi")
	}
}
